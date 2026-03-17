import { Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Ticket } from '../models/Ticket';
import { AuthRequest } from '../middleware/auth';
import { ticketSchema, replySchema } from '../utils/validation';
import { AgentService } from '../services/agentService';
import { logger } from '../utils/logger';
import type { Types } from 'mongoose';

/**
 * @description Get all tickets with filtering based on user role and query params.
 */
export const getTickets = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { status, my } = req.query;
        const filter: any = {};

        if (status) {
            filter.status = status;
        }

        // Filter by user role
        if (req.user?.role === 'user') {
            filter.createdBy = req.user._id;
        } else if (my === 'true' && (req.user?.role === 'agent' || req.user?.role === 'admin')) {
            filter.assignee = req.user._id;
        }

        const tickets = await Ticket.find(filter)
            .populate('createdBy', 'name email')
            .populate('assignee', 'name email')
            .populate('replies.author', 'name email')
            .sort({ updatedAt: -1 })
            .limit(50);

        res.json(tickets);
    } catch (error) {
        console.log(error)
        next(error);
    }
};

/**
 * @description Get a single ticket by its ID.
 */
export const getTicketById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const ticket = await Ticket.findById(req.params.id)
            .populate('createdBy', 'name email')
            .populate('assignee', 'name email')
            .populate('replies.author', 'name email')
            .populate('agentSuggestionId');

        if (!ticket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }

        // Check permissions for regular users
        if (req.user?.role === 'user' && ticket.createdBy._id.toString() !== (req.user._id as string).toString()) {
            return res.status(403).json({ error: 'Access denied' });
        }
        res.json(ticket);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Create a new ticket.
 */
export const createTicket = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validatedData = ticketSchema.parse(req.body);
        const traceId = uuidv4();

        const ticket = new Ticket({
            ...validatedData,
            createdBy: req.user!._id,
            status: 'open'
        });
        await ticket.save();

        logger.info('Ticket created', {
            ticketId: ticket._id,
            createdBy: req.user?._id,
            traceId
        });

        // Enqueue for triage
        const agentService = AgentService.getInstance();
        await agentService.enqueueTriageJob((ticket._id as string).toString(), traceId);

        // Populate and return
        await ticket.populate('createdBy', 'name email');
        res.status(201).json(ticket);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Add a reply to a ticket (agents/admins only).
 */
export const addReply = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validatedData = replySchema.parse(req.body);
        const { newStatus } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }

        // Add reply
        ticket.replies.push({
            _id: new (require('mongoose').Types.ObjectId)(),
            content: validatedData.content,
            author: req.user!._id as Types.ObjectId,
            authorType: 'agent',
            createdAt: new Date()
        });

        // Update status if provided
        if (newStatus && ['open', 'waiting_human', 'resolved', 'closed'].includes(newStatus)) {
            ticket.status = newStatus;
        }

        // Assign ticket to current agent if not already assigned
        if (!ticket.assignee) {
            ticket.assignee = req.user!._id as Types.ObjectId;
        }

        await ticket.save();

        logger.info('Reply added to ticket', {
            ticketId: ticket._id,
            replyBy: req.user?._id,
            newStatus: newStatus || ticket.status
        });

        await ticket.populate([
            { path: 'createdBy', select: 'name email' },
            { path: 'assignee', select: 'name email' },
            { path: 'replies.author', select: 'name email' }
        ]);

        res.json(ticket);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Assign a ticket to an agent (agents/admins only).
 */
export const assignTicket = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { assigneeId } = req.body;
        const ticket = await Ticket.findById(req.params.id);

        if (!ticket) {
            return res.status(404).json({ error: 'Ticket not found' });
        }

        ticket.assignee = assigneeId || req.user!._id;
        if (ticket.status === 'open') {
            ticket.status = 'waiting_human';
        }
        await ticket.save();

        logger.info('Ticket assigned', {
            ticketId: ticket._id,
            assignedTo: assigneeId || req.user?._id,
            assignedBy: req.user?._id
        });

        await ticket.populate([
            { path: 'createdBy', select: 'name email' },
            { path: 'assignee', select: 'name email' }
        ]);

        res.json(ticket);
    } catch (error) {
        next(error);
    }
};
