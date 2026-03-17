import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export function errorHandler(error: Error, req: Request, res: Response, next: NextFunction): void {
    logger.error('Unhandled error:', error, {
        method: req.method,
        path: req.path,
        body: req.body
    });

    if (res.headersSent) {
        return next(error);
    }

    // Mongoose validation error
    if (error.name === 'ValidationError') {
        res.status(400).json({
            error: 'Validation error',
            details: error.message
        });
        return;
    }

    // Mongoose duplicate key error
    if (error.name === 'MongoServerError' && (error as any).code === 11000) {
        res.status(409).json({
            error: 'Duplicate entry',
            details: 'Resource already exists'
        });
        return;
    }

    // JWT errors
    if (error.name === 'JsonWebTokenError') {
        res.status(401).json({ error: 'Invalid token' });
        return;
    }

    if (error.name === 'TokenExpiredError') {
        res.status(401).json({ error: 'Token expired' });
        return;
    }

    // Default error
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
}
