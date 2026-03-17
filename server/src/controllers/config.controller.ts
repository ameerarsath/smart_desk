import { Response, NextFunction } from 'express';
import { Config } from '../models/Config';
import { AuthRequest } from '../middleware/auth';
import { configSchema } from '../utils/validation';
import { logger } from '../utils/logger';

/**
 * @description Get the application configuration. Creates a default if none exists.
 * @route GET /api/config
 * @access Private (Admin)
 */
export const getConfig = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        let config = await Config.findOne();

        // If no config exists, create one with default values from environment variables or hardcoded defaults
        if (!config) {
            config = new Config({
                autoCloseEnabled: process.env.AUTO_CLOSE_ENABLED === 'true',
                confidenceThreshold: parseFloat(process.env.CONFIDENCE_THRESHOLD || '0.78'),
                slaHours: 24
            });
            await config.save();
        }

        res.json(config);
    } catch (error) {
        next(error);
    }
};

/**
 * @description Update the application configuration.
 * @route PUT /api/config
 * @access Private (Admin)
 */
export const updateConfig = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const validatedData = configSchema.parse(req.body);
        let config = await Config.findOne();

        if (!config) {
            // If no config exists, create a new one with the provided data
            config = new Config(validatedData);
        } else {
            // Otherwise, update the existing config
            Object.assign(config, validatedData);
        }

        await config.save();

        logger.info('Config updated', { updatedBy: req.user?._id, config: validatedData });
        res.json(config);
    } catch (error) {
        next(error);
    }
};
