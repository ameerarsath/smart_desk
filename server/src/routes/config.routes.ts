import { Router } from 'express';
import * as configController from '../controllers/config.controller';
import { authenticate, authorize } from '../middleware/auth';

const router:Router = Router();

// All config routes are protected and require admin privileges.
// The middleware is applied to all routes in this file.
router.use(authenticate, authorize(['admin']));

// Route to get the current configuration
router.get('/', configController.getConfig);

// Route to update the configuration
router.put('/', configController.updateConfig);

export { router as configRoutes };
