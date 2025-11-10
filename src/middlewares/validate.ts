import type { ZodTypeAny, ZodIssue } from 'zod';
import type { Request, Response, NextFunction } from 'express';

import { BadRequestError } from '../utils/errors';

export function validate(schema: ZodTypeAny) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!result.success) {
      const message = result.error.issues.map((issue: ZodIssue) => issue.message).join(', ');
      next(new BadRequestError(message));
      return;
    }

    Object.assign(req, result.data);
    next();
  };
}

