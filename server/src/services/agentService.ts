import { v4 as uuidv4 } from 'uuid';
import { Queue, Worker, Job } from 'bullmq';
import { Types } from 'mongoose';
import { getRedisClient, isRedisAvailable } from '../config/redis';
import { Ticket, ITicket } from '../models/Ticket';
import { AgentSuggestion } from '../models/AgentSuggestion';

import { AuditLog } from '../models/AuditLog';
import { Article } from '../models/Article';
import { Config } from '../models/Config';
import { User } from '../models/User';
import { LLMProvider, StubLLMProvider, OpenAILLMProvider } from "./llmProvider"
import { KnowledgeBaseService } from './knowledgeBaseService';
import { logger } from '../utils/logger';

interface TriageJob {
    ticketId: string;
    traceId: string;
}

export class AgentService {
    private static instance: AgentService;
    private llmProvider: LLMProvider;
    private kbService: KnowledgeBaseService;
    private triageQueue?: Queue;
    private triageWorker?: Worker;
    private useQueue: boolean = false;

    private constructor() {
        // Initialize LLM provider based on environment
        if (process.env.STUB_MODE === 'true' || !process.env.OPENAI_API_KEY) {
            this.llmProvider = new StubLLMProvider();
        } else {
            this.llmProvider = new OpenAILLMProvider(process.env.OPENAI_API_KEY!);
        }

        this.kbService = new KnowledgeBaseService();
    }

    static getInstance(): AgentService {
        if (!AgentService.instance) {
            AgentService.instance = new AgentService();
        }
        return AgentService.instance;
    }

    async initialize(): Promise<void> {
        try {
            if (isRedisAvailable()) {
                const redis = getRedisClient()!;

                this.triageQueue = new Queue('triage', {
                    connection: redis,
                    defaultJobOptions: {
                        attempts: 3,
                        backoff: { type: 'exponential', delay: 2000 },
                        removeOnComplete: 100,
                        removeOnFail: 50,
                    },
                });

                this.triageWorker = new Worker('triage', this.processTriageJob.bind(this), {
                    connection: redis,
                    concurrency: 5,
                });

                this.triageWorker.on('completed', (job) => {
                    logger.info('Triage job completed', { jobId: job.id, ticketId: job.data.ticketId });
                });

                this.triageWorker.on('failed', (job, err) => {
                    logger.error('Triage job failed', err, { jobId: job?.id, ticketId: job?.data.ticketId });
                });

                this.useQueue = true;
                logger.info('Agent service initialized with Redis queue');
            } else {
                this.useQueue = false;
                logger.info('Agent service initialized without Redis (synchronous mode)');
            }
        } catch (error) {
            logger.error('Failed to initialize agent service:', error);
            throw error;
        }
    }

    async enqueueTriageJob(ticketId: string, traceId: string): Promise<void> {
        if (this.useQueue && this.triageQueue) {
            await this.triageQueue.add('triage-ticket', {
                ticketId,
                traceId,
            } as TriageJob, {
                delay: 1000,
            });
            logger.info('Triage job enqueued', { ticketId, traceId });
        } else {
            // Process synchronously when Redis is not available
            logger.info('Processing triage job synchronously', { ticketId, traceId });
            await this.processTriageJob({ data: { ticketId, traceId } } as Job<TriageJob>);
        }
    }

    private async processTriageJob(job: Job<TriageJob>): Promise<void> {
        const { ticketId, traceId } = job.data;
        const startTime = Date.now();

        try {
            logger.info('Starting triage process', { ticketId, traceId });

            // 1. Fetch ticket
            const ticket = await Ticket.findById(ticketId);
            if (!ticket) {
                throw new Error(`Ticket ${ticketId} not found`);
            }

            await this.logAudit(ticketId, traceId, 'system', 'TRIAGE_STARTED', {});

            // 2. Plan (simple state machine for now)
            const plan = ['classify', 'retrieve', 'draft', 'decide'];
            await this.logAudit(ticketId, traceId, 'system', 'PLAN_CREATED', { plan });

            // 3. Classify
            const classification = await this.classify(ticket, traceId);
            await this.logAudit(ticketId, traceId, 'system', 'TICKET_CLASSIFIED', classification);

            // 4. Retrieve KB articles
            const articles = await this.retrieveKBArticles(ticket, classification.predictedCategory, traceId);
            await this.logAudit(ticketId, traceId, 'system', 'KB_ARTICLES_RETRIEVED', {
                count: articles.length,
                articleIds: articles.map(a => a._id)
            });

            // 5. Draft reply
            const draft = await this.draftReply(ticket, articles, traceId);
            await this.logAudit(ticketId, traceId, 'system', 'DRAFT_GENERATED', {
                draftLength: draft.draftReply.length,
                citations: draft.citations
            });

            // 6. Create agent suggestion
            const latencyMs = Date.now() - startTime;
            const suggestion = new AgentSuggestion({
                ticketId: ticket._id as Types.ObjectId,
                predictedCategory: classification.predictedCategory,
                articleIds: articles.map(a => a._id),
                draftReply: draft.draftReply,
                confidence: classification.confidence,
                autoClosed: false,
                modelInfo: {
                    provider: process.env.STUB_MODE === 'true' ? 'stub' : 'openai',
                    model: process.env.STUB_MODE === 'true' ? 'deterministic' : 'gpt-3.5-turbo',
                    promptVersion: 'v1.0',
                    latencyMs
                }
            });

            await suggestion.save();

            // Update ticket with suggestion reference
            ticket.agentSuggestionId = suggestion._id as Types.ObjectId;
            ticket.category = classification.predictedCategory;

            // 7. Make decision
            const config = await this.getConfig();
            const shouldAutoClose = config.autoCloseEnabled &&
                classification.confidence >= config.confidenceThreshold;

            if (shouldAutoClose) {
                await this.autoCloseTicket(ticket, suggestion, traceId);
            } else {
                await this.assignToHuman(ticket, traceId);
            }

            await ticket.save();

            logger.info('Triage process completed', {
                ticketId,
                traceId,
                confidence: classification.confidence,
                autoClosed: shouldAutoClose,
                latencyMs
            });

        } catch (error) {
            logger.error('Triage process failed', error, { ticketId, traceId });

            await this.logAudit(ticketId, traceId, 'system', 'TRIAGE_FAILED', {
                error: error instanceof Error ? error.message : 'Unknown error'
            });

            // Update ticket status to indicate failure
            await Ticket.findByIdAndUpdate(ticketId, { status: 'open' });

            throw error;
        }
    }

    private async classify(ticket: ITicket, traceId: string) {
        const text = `${ticket.title} ${ticket.description}`;
        return await this.llmProvider.classify(text);
    }

    private async retrieveKBArticles(ticket: ITicket, category: string, traceId: string) {
        const query = `${ticket.title} ${ticket.description}`;
        return await this.kbService.searchArticles(query, category, 3);
    }

    private async draftReply(ticket: ITicket, articles: any[], traceId: string) {
        const text = `${ticket.title} ${ticket.description}`;
        return await this.llmProvider.draft(text, articles);
    }

    private async autoCloseTicket(ticket: ITicket, suggestion: any, traceId: string): Promise<void> {
        // Add agent reply
        ticket.replies.push({
            _id: new (require('mongoose').Types.ObjectId)(),
            content: suggestion.draftReply,
            author: await this.getSystemUserId(),
            authorType: 'system',
            createdAt: new Date()
        });

        ticket.status = 'resolved';
        suggestion.autoClosed = true;

        await this.logAudit(String(ticket._id), traceId, 'system', 'AUTO_CLOSED', {
            confidence: suggestion.confidence,
            draftReply: suggestion.draftReply.substring(0, 100)
        });
    }

    private async assignToHuman(ticket: ITicket, traceId: string): Promise<void> {
        // Find an available agent (simple round-robin for now)
        const availableAgent = await User.findOne({ role: 'agent' });

        ticket.status = 'waiting_human';
        if (availableAgent) {
            ticket.assignee = availableAgent._id as Types.ObjectId;
        }

        await this.logAudit(String(ticket._id), traceId, 'system', 'ASSIGNED_TO_HUMAN', {
            assigneeId: availableAgent?._id?.toString() || null
        });
    }

    private async logAudit(ticketId: string, traceId: string, actor: string, action: string, meta: any): Promise<void> {
        try {
            const auditLog = new AuditLog({
                ticketId,
                traceId,
                actor,
                action,
                meta,
                timestamp: new Date()
            });
            await auditLog.save();
        } catch (error) {
            logger.error('Failed to log audit entry', error, { ticketId, traceId, action });
        }
    }

    private async getConfig() {
        let config = await Config.findOne();
        if (!config) {
            config = new Config({
                autoCloseEnabled: process.env.AUTO_CLOSE_ENABLED === 'true',
                confidenceThreshold: parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.78'),
                slaHours: 24
            });
            await config.save();
        }
        return config;
    }

    private async getSystemUserId(): Promise<Types.ObjectId> {
        let systemUser = await User.findOne({ email: 'system@helpdesk.ai' });
        if (!systemUser) {
            systemUser = new User({
                name: 'System',
                email: 'system@helpdesk.ai',
                passwordHash: 'system',
                role: 'agent'
            });
            await systemUser.save();
        }
        return systemUser._id as Types.ObjectId;
    }
}