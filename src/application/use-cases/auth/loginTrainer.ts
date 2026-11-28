import { randomUUID } from 'node:crypto';

import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { env } from '@main/config/env';
import { IHashProvider } from '@domain/providers/hash-provider';
import { ITokenProvider } from '@domain/providers/token-provider';
import { IRefreshTokenRepository } from '@domain/repositories/refresh-token-repository';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface LoginTrainerInput {
  email: string;
  password: string;
}

interface LoginTrainerOutput {
  accessToken: string;
  refreshToken: string;
}

export class LoginTrainerUseCase {
  constructor(
    private trainerRepository: ITrainerRepository,
    private hashProvider: IHashProvider,
    private tokenProvider: ITokenProvider,
    private refreshTokenRepository: IRefreshTokenRepository,
  ) {}

  async execute(data: LoginTrainerInput): Promise<LoginTrainerOutput> {
    const trainer = await this.trainerRepository.findByEmail(data.email);

    if (!trainer) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const passwordMatches = await this.hashProvider.compare(
      data.password,
      trainer.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedError('Credenciais inválidas.');
    }

    const accessToken = this.tokenProvider.generate({
      sub: trainer.id,
      role: trainer.role,
    });

    const refreshToken = randomUUID();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_EXPIRES_DAYS);

    await this.refreshTokenRepository.create({
      token: refreshToken,
      trainerId: trainer.id,
      expiresAt,
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
