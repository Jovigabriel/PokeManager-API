import { NextFunction, Request, Response } from 'express';

import { UnauthorizedError } from '@domain/errors/unauthorized.error';

import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { revokedTokenService } from '@infrastructure/security/revoked-token.service';

const tokenProvider = new JwtTokenProvider();

export function ensureAuthenticated(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  const authorizationHeader = req.headers.authorization;

  if (!authorizationHeader) {
    throw new UnauthorizedError('Token não informado.');
  }

  const [type, token] = authorizationHeader.split(' ');

  if (type !== 'Bearer' || !token) {
    throw new UnauthorizedError('Token inválido.');
  }

  if (revokedTokenService.isRevoked(token)) {
    throw new UnauthorizedError('Token revogado.');
  }

  try {
    const payload = tokenProvider.verify(token);

    req.user = {
      id: payload.sub,
      role: payload.role,
    };

    next();
  } catch {
    throw new UnauthorizedError('Token inválido ou expirado.');
  }
}
