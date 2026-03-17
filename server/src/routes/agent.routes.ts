import { Router } from 'express';
import * as agentController from '../controllers/agent.controller';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All agent routes require authentication.
router.use(authenticate);

// Agent/Admin routes
router.get('/suggestion/:ticketId', authorize(['agent', 'admin']), agentController.getSuggestion);

// Admin-only routes
router.post('/triage', authorize(['admin']), agentController.triggerTriage);

export { router as agentRoutes };
