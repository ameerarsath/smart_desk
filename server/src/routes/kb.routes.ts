import { Router } from 'express';
import * as kbController from '../controllers/kb.controller';
import { authenticate, authorize } from '../middleware/auth';

const router: Router = Router();

// All routes are protected by authentication.
router.use(authenticate);

router.get('/', kbController.getArticles);
router.get('/:id', kbController.getArticleById);

// Admin-only routes are further protected by authorization.
router.post('/', authorize(['admin']), kbController.createArticle);
router.put('/:id', authorize(['admin']), kbController.updateArticle);
router.delete('/:id', authorize(['admin']), kbController.deleteArticle);

export { router as kbRoutes };
