import type { Request, Response, NextFunction } from 'express';

import { logger } from '../utils/logger';
import { AppError } from '../utils/errors';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  let error = err;

  if (!(error instanceof AppError)) {
    logger.error('Unexpected error', err);
    error = new AppError('Internal server error', 500, false);
  }

  const appError = error as AppError;

  res.status(appError.statusCode).json({
    status: 'error',
    message: appError.message
  });
}

