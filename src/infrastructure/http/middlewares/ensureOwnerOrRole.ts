import { NextFunction, Request, Response } from 'express';

import { AppError } from '@domain/errors/app.error';

// A rota legada aceita trainerId na URL, mas não permite capturas
// em nome de outro treinador sem permissão administrativa.
export function ensureOwnerOrRole(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const trainerId = String(req.params.trainerId);

  if (
    req.user.id !== trainerId &&
    req.user.role !== 'GYM_LEADER' &&
    req.user.role !== 'ADMIN'
  ) {
    throw new AppError('Sem permissão para este treinador.', 403);
  }

  next();
}
