import jwt from 'jsonwebtoken';

import { config } from '../config/env';
import { logger } from './logger';

export interface UserPayload {
  sub: string;
  email: string;
  sessionId: string;
}

function getSecret(): string {
  return config.jwt.secret.trim();
}

export function signJwt(payload: UserPayload): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn: config.jwt.expiresIn
  });
}

export function verifyJwt(token: string): UserPayload | null {
  try {
    return jwt.verify(token, getSecret()) as UserPayload;
  } catch (error) {
    logger.warn('JWT verification failed', error);
    return null;
  }
}

