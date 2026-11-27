import { Request, Response } from 'express';

import { GetCurrentTrainerUseCase } from '@application/use-cases/auth/getCurrentTrainer';
import { LoginTrainerUseCase } from '@application/use-cases/auth/loginTrainer';
import { LogoutTrainerUseCase } from '@application/use-cases/auth/logoutTrainer';
import { RefreshAccessTokenUseCase } from '@application/use-cases/auth/refreshAccessToken';
import { RegisterTrainerUseCase } from '@application/use-cases/auth/registerTrainer';

import { UnauthorizedError } from '@domain/errors/unauthorized.error';

import { serializeTrainer } from '@infrastructure/http/serializers/trainerSerializer';
import { revokedTokenService } from '@infrastructure/security/revoked-token.service';

import { env } from '@main/config/env';

export class AuthController {
  constructor(
    private registerTrainerUseCase: RegisterTrainerUseCase,
    private loginTrainerUseCase: LoginTrainerUseCase,
    private getCurrentTrainerUseCase: GetCurrentTrainerUseCase,
    private refreshAccessTokenUseCase: RefreshAccessTokenUseCase,
    private logoutTrainerUseCase: LogoutTrainerUseCase,
  ) {}

  async register(req: Request, res: Response): Promise<Response> {
    const { name, email, city, password } = req.body;

    const trainer = await this.registerTrainerUseCase.execute({
      name,
      email,
      city,
      password,
    });

    return res.status(201).json(serializeTrainer(trainer));
  }

  async login(req: Request, res: Response): Promise<Response> {
    const { email, password } = req.body;

    const result = await this.loginTrainerUseCase.execute({
      email,
      password,
    });

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      accessToken: result.accessToken,
    });
  }

  async me(req: Request, res: Response): Promise<Response> {
    const trainer = await this.getCurrentTrainerUseCase.execute(req.user.id);

    return res.status(200).json(serializeTrainer(trainer));
  }

  async refreshToken(req: Request, res: Response): Promise<Response> {
    const currentRefreshToken = req.cookies.refreshToken;

    if (!currentRefreshToken) {
      throw new UnauthorizedError('Refresh token não informado.');
    }

    const result =
      await this.refreshAccessTokenUseCase.execute(currentRefreshToken);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: env.REFRESH_TOKEN_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      accessToken: result.accessToken,
    });
  }

  async logout(req: Request, res: Response): Promise<Response> {
    const refreshToken = req.cookies.refreshToken;

    if (refreshToken) {
      await this.logoutTrainerUseCase.execute(refreshToken);
    }

    const authorizationHeader = req.headers.authorization;

    if (authorizationHeader) {
      const [type, token] = authorizationHeader.split(' ');

      if (type === 'Bearer' && token) {
        revokedTokenService.revoke(token);
      }
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict',
    });

    return res.status(204).send();
  }
}
