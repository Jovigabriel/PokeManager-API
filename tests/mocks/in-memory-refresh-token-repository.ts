
import { randomUUID } from 'node:crypto';

import {
  IRefreshTokenRepository,
  RefreshTokenData,
} from '@domain/repositories/refresh-token-repository';

export class InMemoryRefreshTokenRepository
  implements IRefreshTokenRepository
{
  public tokens: RefreshTokenData[] = [];

  async create(data: {
    token: string;
    trainerId: string;
    expiresAt: Date;
  }): Promise<RefreshTokenData> {
    const refreshToken: RefreshTokenData = {
      id: randomUUID(),
      token: data.token,
      trainerId: data.trainerId,
      expiresAt: data.expiresAt,
      createdAt: new Date(),
    };

    this.tokens.push(refreshToken);

    return refreshToken;
  }

  async findByToken(token: string): Promise<RefreshTokenData | null> {
    return this.tokens.find((item) => item.token === token) ?? null;
  }

  async deleteByToken(token: string): Promise<void> {
    this.tokens = this.tokens.filter(
      (item) => item.token !== token,
    );
  }
}
