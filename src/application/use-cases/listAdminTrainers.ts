import {
  AdminTrainerSummary,
  IAdminTrainerQueryRepository,
} from '@domain/repositories/admin-trainer-query-repository';

interface ListAdminTrainersInput {
  page: number;
  limit: number;
}

interface ListAdminTrainersOutput {
  data: AdminTrainerSummary[];
  meta: { page: number; limit: number; total: number };
}

export class ListAdminTrainersUseCase {
  constructor(private readonly repository: IAdminTrainerQueryRepository) {}

  async execute(input: ListAdminTrainersInput): Promise<ListAdminTrainersOutput> {
    const [data, total] = await Promise.all([this.repository.list(input), this.repository.count()]);

    return { data, meta: { page: input.page, limit: input.limit, total } };
  }
}
