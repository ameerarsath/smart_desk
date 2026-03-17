import { connectDatabase } from './config/database';
import { connectRedis } from './config/redis';
import { logger } from './utils/logger';
import { AgentService } from './services/agentService';
import { app } from './app';

const PORT = process.env.PORT || 8080;

async function startServer() {
  try {
    await connectDatabase();
    await connectRedis();

    // Initialize agent service
    await AgentService.getInstance().initialize();

    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
      logger.info(`Stub mode: ${process.env.STUB_MODE}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();