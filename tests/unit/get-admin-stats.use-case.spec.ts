import { describe, expect, it, jest } from '@jest/globals';

import { GetAdminStatsUseCase } from '@application/use-cases/getAdminStats';
import { AdminStats, IAdminStatsRepository } from '@domain/repositories/admin-stats-repository';

const stats: AdminStats = {
  totalAccounts: 4,
  totalTrainers: 2,
  totalGymLeaders: 1,
  totalAdmins: 1,
  totalPokemons: 3,
  totalCapturedPokemons: 2,
};

describe('GetAdminStatsUseCase', () => {
  it('retorna as contagens fornecidas pelo repositório', async () => {
    const getStats = jest.fn<() => Promise<AdminStats>>().mockResolvedValue(stats);
    const repository: IAdminStatsRepository = { getStats };

    await expect(new GetAdminStatsUseCase(repository).execute()).resolves.toEqual(stats);
    expect(getStats).toHaveBeenCalledTimes(1);
  });

  it('aceita um banco sem contas ou Pokémon', async () => {
    const empty = Object.fromEntries(
      Object.keys(stats).map((key) => [key, 0]),
    ) as unknown as AdminStats;
    const repository: IAdminStatsRepository = { getStats: async () => empty };
    await expect(new GetAdminStatsUseCase(repository).execute()).resolves.toEqual(empty);
  });
});
