import { Express } from 'express';
import { authRoutes } from './auth.routes';
import { kbRoutes } from './kb.routes';
import { ticketRoutes } from './ticket.routes';
import { agentRoutes } from './agent.routes';
import { configRoutes } from './config.routes';
import { auditRoutes } from './audit.routes';

/**
 * @description Sets up all application routes.
 * @param {Express} app - The Express application instance.
 */
export function setupRoutes(app: Express): void {
    // Each module's routes are prefixed with their base path.
    
    app.use('/api/auth', authRoutes);
    app.use('/api/kb', kbRoutes);
    app.use('/api/tickets', ticketRoutes);
    app.use('/api/agent', agentRoutes);
    app.use('/api/config', configRoutes);
    app.use('/api/audit', auditRoutes);
}