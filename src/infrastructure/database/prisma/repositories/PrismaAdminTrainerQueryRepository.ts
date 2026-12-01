import { prisma } from '@infrastructure/database/prisma/prisma';
import {
  AdminTrainerSummary,
  IAdminTrainerQueryRepository,
} from '@domain/repositories/admin-trainer-query-repository';

export class PrismaAdminTrainerQueryRepository implements IAdminTrainerQueryRepository {
  async list(input: { page: number; limit: number }): Promise<AdminTrainerSummary[]> {
    return prisma.trainer.findMany({
      skip: (input.page - 1) * input.limit,
      take: input.limit,
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        name: true,
        email: true,
        city: true,
        role: true,
      },
    });
  }

  async count(): Promise<number> {
    return prisma.trainer.count();
  }
}
