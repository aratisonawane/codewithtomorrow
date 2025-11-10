import type { User } from '@prisma/client';

import { BadRequestError, UnauthorizedError } from '../utils/errors';
import { hashPassword, verifyPassword } from '../utils/password';
import { signJwt } from '../utils/jwt';
import { SessionService } from './session.service';
import { UserRepository } from '../repositories/user.repository';

interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

interface LoginInput {
  email: string;
  password: string;
  userAgent?: string;
  ipAddress?: string;
}

export class AuthService {
  static async register({ email, password, name }: RegisterInput): Promise<User> {
    const existing = await UserRepository.findByEmail(email);
    if (existing) {
      throw new BadRequestError('Email is already registered');
    }

    const passwordHash = await hashPassword(password);
    return UserRepository.create({
      email,
      passwordHash,
      name
    });
  }

  static async login({ email, password, userAgent, ipAddress }: LoginInput): Promise<{
    token: string;
    user: User;
    sessionId: string;
  }> {
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const session = await SessionService.createExclusiveSession(user.id, userAgent, ipAddress);
    const token = signJwt({
      sub: user.id,
      email: user.email,
      sessionId: session.id
    });

    return { token, user, sessionId: session.id };
  }

  static async logout(sessionId: string): Promise<void> {
    await SessionService.invalidateSession(sessionId);
  }

  static async me(userId: string): Promise<User> {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User session not found');
    }

    return user;
  }
}

