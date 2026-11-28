import { randomUUID } from 'node:crypto';

import jwt from 'jsonwebtoken';

import { ITokenProvider, TokenPayload } from '@domain/providers/token-provider';

import { env } from '@main/config/env';

export class JwtTokenProvider implements ITokenProvider {
  generate(payload: TokenPayload): string {
    return jwt.sign(
      {
        role: payload.role,
      },
      env.JWT_SECRET,
      {
        subject: payload.sub,
        jwtid: randomUUID(),
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
      },
    );
  }

  verify(token: string): TokenPayload {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;

    return {
      sub: String(decoded.sub),
      role: decoded.role as TokenPayload['role'],
    };
  }
}
