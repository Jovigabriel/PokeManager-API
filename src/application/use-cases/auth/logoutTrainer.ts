import { IRefreshTokenRepository } from '@domain/repositories/refresh-token-repository';

export class LogoutTrainerUseCase {
  constructor(private refreshTokenRepository: IRefreshTokenRepository) {}

  async execute(refreshToken: string): Promise<void> {
    const storedRefreshToken =
      await this.refreshTokenRepository.findByToken(refreshToken);

    if (!storedRefreshToken) {
      return;
    }

    await this.refreshTokenRepository.deleteByToken(refreshToken);
  }
}
