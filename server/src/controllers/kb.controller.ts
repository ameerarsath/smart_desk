import { Response, NextFunction } from 'express';
import { Article } from '../models/Article';
import { AuthRequest } from '../middleware/auth';
import { articleSchema } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * @description Get all articles with optional filtering and search.
 */
export const getArticles = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const { query, status, tags } = req.query;
        const filter: any = {};

        // Non-admin users can only see published articles
        if (req.user?.role !== 'admin') {
            filter.status = 'published';
        } else if (status) {
            filter.status = status;
        }

        if (query) {
            const searchRegex = new RegExp(query as string, 'i');
            filter.$or = [
                { title: searchRegex },
                { body: searchRegex },
                { tags: searchRegex }
            ];
        }

        if (tags) {
            const tagArray = Array.isArray(tags) ? tags : [tags];
            filter.tags = { $in: tagArray };
        }

        const articles = await Article.find(filter)
            .sort({ updatedAt: -1 })
            .limit(50);

        res.json(articles);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Get a single article by its ID.
 */
export const getArticleById = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const article = await Article.findById(req.params.id);
        if (!article) {
            return res.status(404).json({ error: 'Article not found' });
        }
        res.json(article);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Create a new article (admin only).
 */
export const createArticle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validatedData = articleSchema.parse(req.body);
        const article = new Article(validatedData);
        await article.save();

        logger.info('Article created', { articleId: article._id, createdBy: req.user?._id });
        res.status(201).json(article);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Update an existing article (admin only).
 */
export const updateArticle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validatedData = articleSchema.parse(req.body);
        const article = await Article.findByIdAndUpdate(
            req.params.id,
            validatedData,
            { new: true, runValidators: true }
        );

        if (!article) {
            return res.status(404).json({ error: 'Article not found' });
        }

        logger.info('Article updated', { articleId: article._id, updatedBy: req.user?._id });
        res.json(article);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Delete an article (admin only).
 */
export const deleteArticle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const article = await Article.findByIdAndDelete(req.params.id);
        if (!article) {
            return res.status(404).json({ error: 'Article not found' });
        }

        logger.info('Article deleted', { articleId: article._id, deletedBy: req.user?._id });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
};
