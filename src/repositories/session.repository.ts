import type { Session } from '@prisma/client';

import { prisma } from '../config/prisma';

export interface CreateSessionInput {
  userId: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  expiresAt: Date;
}

export class SessionRepository {
  static create(data: CreateSessionInput): Promise<Session> {
    return prisma.session.create({ data });
  }

  static async deleteByUserId(userId: string): Promise<number> {
    const result = await prisma.session.deleteMany({ where: { userId } });
    return result.count;
  }

  static async deleteById(id: string): Promise<void> {
    await prisma.session.deleteMany({ where: { id } });
  }

  static findById(id: string): Promise<Session | null> {
    return prisma.session.findUnique({ where: { id } });
  }

  static async updateExpiry(id: string, expiresAt: Date): Promise<void> {
    await prisma.session.update({
      where: { id },
      data: { expiresAt }
    });
  }
}

