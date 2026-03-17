import { Redis } from 'ioredis';
import { logger } from '../utils/logger';

let redisClient: Redis | null = null;
let redisAvailable = false;

export async function connectRedis(): Promise<void> {
    try {
        const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

        redisClient = new Redis(redisUrl, {
            maxRetriesPerRequest: null,
            lazyConnect: true,
            connectTimeout: 5000,
            retryStrategy: (times) => {
                if (times > 2) return null; // Stop retrying after 2 attempts
                return Math.min(times * 500, 2000);
            },
        });

        redisClient.on('connect', () => {
            redisAvailable = true;
            logger.info('Connected to Redis');
        });

        redisClient.on('error', (error) => {
            redisAvailable = false;
            logger.warn('Redis not available, running without job queue:', error.message);
        });

        // Try to connect with a timeout
        await Promise.race([
            redisClient.connect(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Redis connection timeout')), 5000))
        ]);

    } catch (error: any) {
        redisAvailable = false;
        redisClient = null;
        logger.warn('Redis not available, triage jobs will be processed synchronously');
    }
}

export function getRedisClient(): Redis | null {
    return redisClient;
}

export function isRedisAvailable(): boolean {
    return redisAvailable && redisClient !== null;
}

