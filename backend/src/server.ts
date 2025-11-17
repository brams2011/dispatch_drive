import 'dotenv/config';
import { createServer } from 'http';
import app from './app';
import { AppDataSource } from './config/database';
import { initializeSocketIO } from './socket/socket';
import { logger } from './utils/logger';
import { connectRedis } from './config/redis';

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Initialize Database
    logger.info('Initializing database connection...');
    await AppDataSource.initialize();
    logger.info('Database connected successfully');

    // Initialize Redis
    logger.info('Connecting to Redis...');
    await connectRedis();
    logger.info('Redis connected successfully');

    // Create HTTP server
    const httpServer = createServer(app);

    // Initialize Socket.IO
    initializeSocketIO(httpServer);
    logger.info('Socket.IO initialized');

    // Start server
    httpServer.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🗄️  Database: ${process.env.DB_DATABASE}`);
      logger.info(`🔴 Redis: ${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`);
    });

    // Graceful shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received, shutting down gracefully');
      httpServer.close(() => {
        logger.info('Server closed');
        AppDataSource.destroy();
        process.exit(0);
      });
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
