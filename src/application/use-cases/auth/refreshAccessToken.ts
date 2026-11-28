import { randomUUID } from 'node:crypto';

import { UnauthorizedError } from '@domain/errors/unauthorized.error';
import { env } from '@main/config/env';
import { ITokenProvider } from '@domain/providers/token-provider';
import { IRefreshTokenRepository } from '@domain/repositories/refresh-token-repository';
import { ITrainerRepository } from '@domain/repositories/trainer-repository';

interface RefreshAccessTokenOutput {
  accessToken: string;
  refreshToken: string;
}

export class RefreshAccessTokenUseCase {
  constructor(
    private refreshTokenRepository: IRefreshTokenRepository,
    private trainerRepository: ITrainerRepository,
    private tokenProvider: ITokenProvider,
  ) {}

  async execute(
    currentRefreshToken: string,
  ): Promise<RefreshAccessTokenOutput> {
    const storedRefreshToken =
      await this.refreshTokenRepository.findByToken(currentRefreshToken);

    if (!storedRefreshToken) {
      throw new UnauthorizedError('Refresh token inválido.');
    }

    if (storedRefreshToken.expiresAt.getTime() < Date.now()) {
      await this.refreshTokenRepository.deleteByToken(currentRefreshToken);

      throw new UnauthorizedError('Refresh token expirado.');
    }

    const trainer = await this.trainerRepository.findById(
      storedRefreshToken.trainerId,
    );

    if (!trainer) {
      await this.refreshTokenRepository.deleteByToken(currentRefreshToken);

      throw new UnauthorizedError('Treinador não encontrado.');
    }

    // Rotação: o refresh token usado deixa de existir.
    await this.refreshTokenRepository.deleteByToken(currentRefreshToken);

    const newRefreshToken = randomUUID();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + env.REFRESH_TOKEN_EXPIRES_DAYS);

    await this.refreshTokenRepository.create({
      token: newRefreshToken,
      trainerId: trainer.id,
      expiresAt,
    });

    const accessToken = this.tokenProvider.generate({
      sub: trainer.id,
      role: trainer.role,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
    };
  }
}
