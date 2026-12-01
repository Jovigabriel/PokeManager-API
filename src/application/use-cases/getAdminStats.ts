import { AdminStats, IAdminStatsRepository } from '@domain/repositories/admin-stats-repository';

export class GetAdminStatsUseCase {
  constructor(private readonly repository: IAdminStatsRepository) {}

  async execute(): Promise<AdminStats> {
    return this.repository.getStats();
  }
}
