import { Response, NextFunction } from 'express';
import { AgentSuggestion } from '../models/AgentSuggestion';
import { AuthRequest } from '../middleware/auth';
import { AgentService } from '../services/agentService';
import { v4 as uuidv4 } from 'uuid';

/**
 * @description Get an AI agent's suggestion for a specific ticket.
 */
export const getSuggestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const suggestion = await AgentSuggestion.findOne({ ticketId: req.params.ticketId })
            .populate('articleIds', 'title body tags')
            .sort({ createdAt: -1 });

        if (!suggestion) {
            return res.status(404).json({ error: 'No suggestion found for this ticket' });
        }

        res.json(suggestion);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Manually trigger the triage process for a ticket.
 */
export const triggerTriage = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { ticketId } = req.body;

        if (!ticketId) {
            return res.status(400).json({ error: 'ticketId is required' });
        }

        const agentService = AgentService.getInstance();
        const traceId = uuidv4();

        await agentService.enqueueTriageJob(ticketId, traceId);

        res.json({ message: 'Triage job enqueued', traceId });
    } catch (error) {
        next(error);
    }
};
