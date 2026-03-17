import { Router } from 'express';
import * as ticketController from '../controllers/ticket.controller';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All ticket routes require authentication.
router.use(authenticate);

router.get('/', ticketController.getTickets);
router.post('/', ticketController.createTicket);
router.get('/:id', ticketController.getTicketById);

// Routes requiring agent or admin privileges.
router.post('/:id/reply', authorize(['agent', 'admin']), ticketController.addReply);
router.post('/:id/assign', authorize(['agent', 'admin']), ticketController.assignTicket);

export { router as ticketRoutes };
