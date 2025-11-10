import http from 'http';

import { app } from './app';
import { config } from './config/env';
import { logger } from './utils/logger';
import { disconnectPrisma } from './config/prisma';
import { SocketManager } from './socket/socket-manager';

const server = http.createServer(app);

SocketManager.init(server);

server.listen(config.port, () => {
  logger.info(`Server listening on port ${config.port}`);
});

const gracefulShutdown = async () => {
  logger.info('Shutting down gracefully...');
  server.close(async () => {
    await disconnectPrisma();
    logger.info('Shutdown complete');
    process.exit(0);
  });
};

process.on('SIGINT', gracefulShutdown);
process.on('SIGTERM', gracefulShutdown);

