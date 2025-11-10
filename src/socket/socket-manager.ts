import type { Server as HttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

import { config } from '../config/env';
import { logger } from '../utils/logger';
import type { Article } from '@prisma/client';

export class SocketManager {
  private static io: SocketIOServer | null = null;

  static init(server: HttpServer): SocketIOServer {
    if (this.io) {
      return this.io;
    }

    this.io = new SocketIOServer(server, {
      cors: {
        origin: config.cors.origin,
        credentials: true
      }
    });

    this.io.on('connection', (socket) => {
      logger.info(`Socket connected: ${socket.id}`);

      socket.on('join-room', (room: string) => {
        socket.join(room);
        socket.emit('room:joined', room);
      });

      socket.on('leave-room', (room: string) => {
        socket.leave(room);
        socket.emit('room:left', room);
      });

      socket.on('disconnect', (reason) => {
        logger.info(`Socket disconnected: ${socket.id} - ${reason}`);
      });
    });

    return this.io;
  }

  static getIO(): SocketIOServer {
    if (!this.io) {
      throw new Error('Socket.io server not initialized');
    }
    return this.io;
  }

  static emitArticleCreated(article: Article): void {
    const io = this.getIO();
    io.emit('article:created', article);
    io.to('articles').emit('article:created', article);
  }
}

