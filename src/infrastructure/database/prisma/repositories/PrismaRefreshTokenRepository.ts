import {
  IRefreshTokenRepository,
  RefreshTokenData,
} from '@domain/repositories/refresh-token-repository';

import { prisma } from '../prisma';

export class PrismaRefreshTokenRepository implements IRefreshTokenRepository {
  async create(data: {
    token: string;
    trainerId: string;
    expiresAt: Date;
  }): Promise<RefreshTokenData> {
    return prisma.refreshToken.create({
      data: {
        token: data.token,
        trainerId: data.trainerId,
        expiresAt: data.expiresAt,
      },
    });
  }

  async findByToken(token: string): Promise<RefreshTokenData | null> {
    return prisma.refreshToken.findUnique({
      where: {
        token,
      },
    });
  }

  async deleteByToken(token: string): Promise<void> {
    await prisma.refreshToken.delete({
      where: {
        token,
      },
    });
  }
}
