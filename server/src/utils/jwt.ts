import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { logger } from '../utils/logger';

export interface AuthRequest extends Request {
    user?: IUser;
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
        // Try to get token from cookie first, then fall back to Authorization header
        let token = req.cookies?.auth_token;

        if (!token) {
            const authHeader = req.header('Authorization');
            if (authHeader?.startsWith('Bearer ')) {
                token = authHeader.replace('Bearer ', '');
            }
        }

        if (!token) {
            res.status(401).json({
                success: false,
                error: 'Access denied. No token provided.'
            });
            return;
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        const user = await User.findById(decoded.userId).select('-passwordHash');

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Invalid token.'
            });
            return;
        }

        req.user = user;
        next();
    } catch (error) {
        logger.error('Authentication error:', error);

        // If token is expired, clear the cookie
        if (error instanceof jwt.TokenExpiredError) {
            res.clearCookie('auth_token', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
                path: '/'
            });
        }

        res.status(401).json({
            success: false,
            error: 'Invalid token.'
        });
    }
}

export function authorize(roles: string[]) {
    return (req: AuthRequest, res: Response, next: NextFunction): void => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required.'
            });
            return;
        }

        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions.'
            });
            return;
        }

        next();
    };
}

/**
 * Optional authentication middleware - doesn't require authentication but adds user if present
 */
export async function optionalAuth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
        let token = req.cookies?.auth_token;

        if (!token) {
            const authHeader = req.header('Authorization');
            if (authHeader?.startsWith('Bearer ')) {
                token = authHeader.replace('Bearer ', '');
            }
        }

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
                const user = await User.findById(decoded.userId).select('-passwordHash');
                if (user) {
                    req.user = user;
                }
            } catch (error) {
                // Token is invalid, but that's okay for optional auth
                logger.debug('Optional auth token invalid:', { error: error instanceof Error ? error.message : String(error) });
            }
        }

        next();
    } catch (error) {
        logger.error('Optional authentication error:', error);
        next(); // Continue anyway for optional auth
    }
}