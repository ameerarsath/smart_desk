import { Response, NextFunction } from 'express';
import { AuditLog } from '../models/AuditLog';
import { AuthRequest } from '../middleware/auth';

/**
 * @description Get audit logs for a specific ticket.
 * @route GET /api/audit/tickets/:ticketId
 * @access Private (Agent, Admin)
 */
export const getTicketAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { ticketId } = req.params;

        const auditLogs = await AuditLog.find({ ticketId })
            .sort({ timestamp: 1 }) // Sort by timestamp in ascending order
            .limit(100); // Limit the number of logs returned for performance

        res.json(auditLogs);
    } catch (error) {
        // Pass any errors to the global error handler
        next(error);
    }
};
