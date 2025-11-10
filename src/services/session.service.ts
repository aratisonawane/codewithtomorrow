import type { Session } from '@prisma/client';

import { config } from '../config/env';
import { SessionRepository } from '../repositories/session.repository';

function getExpiryDate(): Date {
  return new Date(Date.now() + config.session.ttlMinutes * 60 * 1000);
}

export class SessionService {
  static async createExclusiveSession(
    userId: string,
    userAgent?: string,
    ipAddress?: string
  ): Promise<Session> {
    await SessionRepository.deleteByUserId(userId);
    return SessionRepository.create({
      userId,
      userAgent,
      ipAddress,
      expiresAt: getExpiryDate()
    });
  }

  static async validateSession(sessionId: string): Promise<Session | null> {
    const session = await SessionRepository.findById(sessionId);
    if (!session) {
      return null;
    }

    if (session.expiresAt.getTime() < Date.now()) {
      await SessionRepository.deleteById(sessionId);
      return null;
    }

    return session;
  }

  static async refreshSession(sessionId: string): Promise<void> {
    await SessionRepository.updateExpiry(sessionId, getExpiryDate());
  }

  static async invalidateSession(sessionId: string): Promise<void> {
    await SessionRepository.deleteById(sessionId);
  }
}

