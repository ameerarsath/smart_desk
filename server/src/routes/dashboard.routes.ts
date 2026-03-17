import { Router } from 'express';
import { getDashboardAnalytics } from '../controllers/dashboard.controller';
import { authorize } from '../middleware/auth';

const router: Router = Router();

// GET /api/dashboard/analytics
router.get('/analytics', authorize(['admin']), getDashboardAnalytics);

export default router;
