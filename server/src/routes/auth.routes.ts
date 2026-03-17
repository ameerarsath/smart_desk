import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { authLimiter } from '../middleware/rateLimiter';
import { authenticate } from '../middleware/auth';

const router: Router = Router();

// Public routes with rate limiting
router.post('/register', authLimiter, authController.register);
router.post('/login', authLimiter, authController.login);

// Protected routes (require authentication)
router.get('/me', authenticate, authController.me);
router.post('/logout', authenticate, authController.logout);
router.post('/refresh', authenticate, authController.refresh);
router.put('/change-password', authenticate, authController.changePassword);

export { router as authRoutes };