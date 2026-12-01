import { describe, expect, it, jest } from '@jest/globals';

import { ListAdminTrainersUseCase } from '@application/use-cases/listAdminTrainers';
import {
  AdminTrainerSummary,
  IAdminTrainerQueryRepository,
} from '@domain/repositories/admin-trainer-query-repository';

const trainer: AdminTrainerSummary = {
  id: 'trainer-1',
  name: 'Ash',
  email: 'ash@test.com',
  city: 'Pallet',
  role: 'TRAINER',
};

function makeRepository(data: AdminTrainerSummary[], total: number) {
  const list = jest
    .fn<(input: { page: number; limit: number }) => Promise<AdminTrainerSummary[]>>()
    .mockResolvedValue(data);
  const count = jest.fn<() => Promise<number>>().mockResolvedValue(total);
  const repository: IAdminTrainerQueryRepository = { list, count };

  return { repository, list, count };
}

describe('ListAdminTrainersUseCase', () => {
  it('retorna os cinco campos e os metadados da paginação', async () => {
    const { repository, list, count } = makeRepository([trainer], 13);

    const response = await new ListAdminTrainersUseCase(repository).execute({
      page: 2,
      limit: 1,
    });

    expect(response).toEqual({
      data: [trainer],
      meta: { page: 2, limit: 1, total: 13 },
    });
    expect(list).toHaveBeenCalledWith({ page: 2, limit: 1 });
    expect(count).toHaveBeenCalledTimes(1);
  });

  it('retorna lista vazia sem inventar usuários', async () => {
    const { repository } = makeRepository([], 0);

    await expect(
      new ListAdminTrainersUseCase(repository).execute({ page: 1, limit: 10 }),
    ).resolves.toEqual({
      data: [],
      meta: { page: 1, limit: 10, total: 0 },
    });
  });
});
