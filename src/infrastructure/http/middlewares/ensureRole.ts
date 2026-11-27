import { NextFunction, Request, Response } from 'express';

import { TrainerRole } from '@domain/entities/trainer';
import { AppError } from '@domain/errors/app.error';

export function ensureRole(...allowedRoles: TrainerRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError('Acesso não autorizado para este recurso.', 403);
    }

    next();
  };
}
