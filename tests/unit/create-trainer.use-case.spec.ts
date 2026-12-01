import { beforeEach, describe, expect, it } from '@jest/globals';

import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { ConflictError } from '@domain/errors/conflict.error';

import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('CreateTrainerUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let createTrainerUseCase: CreateTrainerUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();

    createTrainerUseCase = new CreateTrainerUseCase(trainerRepository);
  });

  it('deve cadastrar um treinador com sucesso', async () => {
    const input = {
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      passwordHash: 'hash-de-teste',
    };

    const trainer = await createTrainerUseCase.execute(input);

    expect(trainer.id).toBeDefined();
    expect(trainer.name).toBe('Ash Ketchum');
    expect(trainer.email).toBe('ash@test.com');
    expect(trainer.role).toBe('TRAINER');

    expect(trainerRepository.trainers).toHaveLength(1);
  });

  it('não deve cadastrar dois treinadores com o mesmo e-mail', async () => {
    const input = {
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      passwordHash: 'hash-de-teste',
    };

    await createTrainerUseCase.execute(input);

    await expect(
      createTrainerUseCase.execute({
        name: 'Outro treinador',
        email: 'ash@test.com',
        city: 'Cerulean',
        passwordHash: 'outro-hash',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(trainerRepository.trainers).toHaveLength(1);
  });
});
