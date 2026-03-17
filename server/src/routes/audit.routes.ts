import { Router } from 'express';
import * as auditController from '../controllers/audit.controller';
import { authenticate, authorize } from '../middleware/auth';

const router:Routes = Router();

// All audit routes are protected and require at least agent privileges.
router.use(authenticate, authorize(['agent', 'admin']));

// Route to get audit logs for a specific ticket
router.get('/tickets/:ticketId', auditController.getTicketAuditLogs);

export { router as auditRoutes };
