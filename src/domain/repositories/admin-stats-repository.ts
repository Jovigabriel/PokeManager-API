export interface AdminStats {
  totalAccounts: number;
  totalTrainers: number;
  totalGymLeaders: number;
  totalAdmins: number;
  totalPokemons: number;
  totalCapturedPokemons: number;
}

export interface IAdminStatsRepository {
  getStats(): Promise<AdminStats>;
}
