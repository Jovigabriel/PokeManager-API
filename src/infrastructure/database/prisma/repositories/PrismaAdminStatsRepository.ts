import { AdminStats, IAdminStatsRepository } from '@domain/repositories/admin-stats-repository';
import { prisma } from '@infrastructure/database/prisma/prisma';

export class PrismaAdminStatsRepository implements IAdminStatsRepository {
  async getStats(): Promise<AdminStats> {
    const [
      totalAccounts,
      totalTrainers,
      totalGymLeaders,
      totalAdmins,
      totalPokemons,
      totalCapturedPokemons,
    ] = await Promise.all([
      prisma.trainer.count(),
      prisma.trainer.count({ where: { role: 'TRAINER' } }),
      prisma.trainer.count({ where: { role: 'GYM_LEADER' } }),
      prisma.trainer.count({ where: { role: 'ADMIN' } }),
      prisma.pokemon.count(),
      prisma.pokemon.count({ where: { trainerId: { not: null } } }),
    ]);

    return {
      totalAccounts,
      totalTrainers,
      totalGymLeaders,
      totalAdmins,
      totalPokemons,
      totalCapturedPokemons,
    };
  }
}
