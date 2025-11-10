import type { Request, Response } from 'express';

import { AuthService } from '../services/auth.service';
import { config } from '../config/env';

function sanitizeUser(user: { passwordHash: string } & Record<string, unknown>) {
  const { passwordHash, ...rest } = user;
  return rest;
}

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    const { email, password, name } = req.body;
    const user = await AuthService.register({ email, password, name });

    res.status(201).json({
      status: 'success',
      data: sanitizeUser(user)
    });
  }

  static async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;
    const { token, user, sessionId } = await AuthService.login({
      email,
      password,
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip
    });

    res.cookie(config.cookie.name, sessionId, {
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: 'strict',
      domain: config.cookie.domain,
      maxAge: config.session.ttlMinutes * 60 * 1000
    });

    res.status(200).json({
      status: 'success',
      data: {
        token,
        user: sanitizeUser(user)
      }
    });
  }

  static async logout(req: Request, res: Response): Promise<void> {
    const sessionId = req.sessionId;
    console.log('Logging out session:', sessionId);  
      if (sessionId) {
      await AuthService.logout(sessionId);
    }

    res.clearCookie(config.cookie.name, {
      domain: config.cookie.domain,
      httpOnly: true,
      secure: config.cookie.secure,
      sameSite: 'strict'
    });

    res.status(204).send();
  }

  static async me(req: Request, res: Response): Promise<void> {
    const user = await AuthService.me(req.user!.sub);

    res.status(200).json({
      status: 'success',
      data: sanitizeUser(user)
    });
  }
}

