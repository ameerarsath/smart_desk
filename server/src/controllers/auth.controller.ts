import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User } from '../models/User';
import { registerSchema, loginSchema } from '../utils/validation';
import { logger } from '../utils/logger';

export interface JwtPayload {
    userId: string;
}

function signAccessToken(payload: JwtPayload): string {
    const secret = process.env.JWT_SECRET as string;
    const options: SignOptions = {
        expiresIn: (process.env.JWT_EXPIRES_IN || '24h') as SignOptions['expiresIn'],
    };
    return jwt.sign(payload, secret, options);
}

function setAuthCookie(res: Response, token: string): void {
    const isProduction = process.env.NODE_ENV === 'production';

    res.cookie('auth_token', token, {
        httpOnly: true,
        secure: isProduction, // Use secure cookies in production
        sameSite: isProduction ? 'strict' : 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        path: '/'
    });
}

function clearAuthCookie(res: Response): void {
    res.clearCookie('auth_token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
        path: '/'
    });
}

/**
 * @description Handles user registration.
 * @route POST /api/auth/register
 */
export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = registerSchema.parse(req.body);

        // Check if user already exists
        const existingUser = await User.findOne({ email: validatedData.email });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: 'User already exists'
            });
        }

        // Create user
        const user = new User({
            name: validatedData.name,
            email: validatedData.email,
            passwordHash: validatedData.password, // Will be hashed by pre-save hook
            role: validatedData.role || 'user'
        });
        await user.save();

        // Generate token and set cookie
        const token = signAccessToken({
            userId: (user._id as string).toString()
        });

        setAuthCookie(res, token);

        logger.info('User registered', {
            userId: user._id,
            email: user.email,
            role: user.role
        });

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @description Handles user login.
 * @route POST /api/auth/login
 */
export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const validatedData = loginSchema.parse(req.body);

        // Find user
        const user = await User.findOne({ email: validatedData.email });
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Verify password
        const isValidPassword = await user.comparePassword(validatedData.password);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: 'Invalid credentials'
            });
        }

        // Generate token and set cookie
        const token = signAccessToken({
            userId: (user._id as string).toString()
        });

        setAuthCookie(res, token);

        logger.info('User logged in', {
            userId: user._id,
            email: user.email
        });

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @description Get current authenticated user information.
 * @route GET /api/auth/me
 */
export const me = async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        res.json({
            success: true,
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @description Handles user logout.
 * @route POST /api/auth/logout
 */
export const logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
        clearAuthCookie(res);

        logger.info('User logged out', {
            userId: (req as any).user?._id
        });

        res.json({
            success: true,
            message: 'Logout successful'
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @description Refresh authentication token.
 * @route POST /api/auth/refresh
 */
export const refresh = async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        // Generate new token
        const token = signAccessToken({
            userId: (req.user._id as string).toString()
        });

        setAuthCookie(res, token);

        res.json({
            success: true,
            message: 'Token refreshed successfully',
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

/**
 * @description Change user password.
 * @route PUT /api/auth/change-password
 */
export const changePassword = async (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'Not authenticated'
            });
        }

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                error: 'Current password and new password are required'
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'New password must be at least 8 characters long'
            });
        }

        // Get user with password
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }

        // Verify current password
        const isValidPassword = await user.comparePassword(currentPassword);
        if (!isValidPassword) {
            return res.status(401).json({
                success: false,
                error: 'Current password is incorrect'
            });
        }

        // Update password
        user.passwordHash = newPassword; // Will be hashed by pre-save hook
        await user.save();

        logger.info('Password changed', {
            userId: user._id
        });

        res.json({
            success: true,
            message: 'Password changed successfully'
        });
    } catch (error) {
        next(error);
    }
};