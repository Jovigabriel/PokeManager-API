import { TrainerRole } from '@domain/entities/trainer';

export interface AdminTrainerSummary {
  id: string;
  name: string;
  email: string;
  city: string;
  role: TrainerRole;
}

export interface IAdminTrainerQueryRepository {
  list(input: { page: number; limit: number }): Promise<AdminTrainerSummary[]>;
  count(): Promise<number>;
}
