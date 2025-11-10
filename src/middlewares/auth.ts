import type { Request, Response, NextFunction } from 'express';

import { UnauthorizedError } from '../utils/errors';
import { verifyJwt } from '../utils/jwt';
import { SessionService } from '../services/session.service';
import { config } from '../config/env';

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : undefined;
  console.log('Auth token:', token);
  if (!token) {
    next(new UnauthorizedError());
    return;
  }

  const payload = verifyJwt(token);
  console.log('Token payload:', payload);
  if (!payload) {
    next(new UnauthorizedError());
    return;
  }

  const sessionId = req.cookies?.[config.cookie.name];
  console.log('Session ID from cookie:', sessionId);
  if (!sessionId || sessionId !== payload.sessionId) {
    next(new UnauthorizedError());
    return;
  }

  const session = await SessionService.validateSession(sessionId);
  if (!session) {
    next(new UnauthorizedError());
    return;
  }

  await SessionService.refreshSession(sessionId);

  req.user = payload;
  req.sessionId = sessionId;

  next();
}

