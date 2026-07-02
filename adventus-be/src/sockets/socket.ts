import { Server as IOServer } from 'socket.io';
import { logger } from '../utils/logger';

export function setupSocket(io: IOServer) {
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
}
