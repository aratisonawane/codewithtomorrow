import type { Prisma, User } from '@prisma/client';

import { prisma } from '../config/prisma';

export class UserRepository {
  static create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  static findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  }

  static findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }
}

