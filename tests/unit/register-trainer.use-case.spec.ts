
import { beforeEach, describe, expect, it } from '@jest/globals';

import { RegisterTrainerUseCase } from '@application/use-cases/auth/registerTrainer';
import { AppError } from '@domain/errors/app.error';

import { FakeHashProvider } from '../mocks/fake-hash-provider';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('RegisterTrainerUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let hashProvider: FakeHashProvider;
  let registerTrainerUseCase: RegisterTrainerUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    hashProvider = new FakeHashProvider();

    registerTrainerUseCase = new RegisterTrainerUseCase(
      trainerRepository,
      hashProvider,
    );
  });

  it('deve cadastrar um treinador e gerar o hash da senha', async () => {
    // Arrange
    const input = {
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      password: 'pikachu123',
    };

    // Act
    const trainer = await registerTrainerUseCase.execute(input);

    // Assert
    expect(trainer.id).toBeDefined();
    expect(trainer.name).toBe('Ash Ketchum');
    expect(trainer.email).toBe('ash@test.com');
    expect(trainer.city).toBe('Pallet');
    expect(trainer.role).toBe('TRAINER');

    expect(trainer.passwordHash).toBe('hashed-pikachu123');
    expect(trainer.passwordHash).not.toBe(input.password);

    expect(trainerRepository.trainers).toHaveLength(1);
  });

  it('não deve cadastrar dois treinadores com o mesmo e-mail', async () => {
    // Arrange
    await registerTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      password: 'pikachu123',
    });

    // Act e Assert
    await expect(
      registerTrainerUseCase.execute({
        name: 'Misty',
        email: 'ash@test.com',
        city: 'Cerulean',
        password: 'staryu123',
      }),
    ).rejects.toBeInstanceOf(AppError);

    expect(trainerRepository.trainers).toHaveLength(1);
  });

  it('deve permitir cadastrar treinadores com e-mails diferentes', async () => {
    // Arrange e Act
    await registerTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      password: 'pikachu123',
    });

    await registerTrainerUseCase.execute({
      name: 'Misty',
      email: 'misty@test.com',
      city: 'Cerulean',
      password: 'staryu123',
    });

    // Assert
    expect(trainerRepository.trainers).toHaveLength(2);

    expect(trainerRepository.trainers[0].email).toBe('ash@test.com');
    expect(trainerRepository.trainers[1].email).toBe('misty@test.com');
  });
});
