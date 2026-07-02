import { appConfig } from './config';
import http from 'http';
import { Server as IOServer } from 'socket.io';
import { app } from './app';
import { connectPrisma, disconnectPrisma } from './db/prisma';
import { setupSocket } from './sockets/socket';
import { logger } from './utils/logger';
import { listRoutes } from './utils/listRoutes';

let server: http.Server;

async function main() {
  await connectPrisma();

  server = http.createServer(app);

  // Configure CORS to whitelist frontend origin
  const allowedOrigins = [appConfig.FRONT_URL];
  const io = new IOServer(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      },
      credentials: true,
    },
  });

  setupSocket(io);

  server
    .listen(appConfig.PORT, () => {
      logger.info(`Server running on ${appConfig.PORT}`);
      listRoutes(app);
    })
    .on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'EADDRINUSE') {
        logger.error(`Port ${appConfig.PORT} is already in use`);
      } else {
        logger.error({ err }, 'Failed to start server');
      }
      process.exit(1);
    });
}

// Graceful shutdown handler
async function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down gracefully`);

  // Disconnect Prisma
  await disconnectPrisma();

  if (server) {
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

main().catch((err) => {
  logger.error({ err }, 'Fatal error during startup');
  process.exit(1);
});
