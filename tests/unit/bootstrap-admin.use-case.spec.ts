import { beforeEach, describe, expect, it } from '@jest/globals';

import { BootstrapAdminUseCase } from '@application/use-cases/bootstrapAdmin';
import { AppError } from '@domain/errors/app.error';

import { FakeHashProvider } from '../mocks/fake-hash-provider';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('BootstrapAdminUseCase', () => {
  let trainers: InMemoryTrainerRepository;
  let useCase: BootstrapAdminUseCase;
  const input = {
    name: 'Administrador',
    email: 'admin@teste.com',
    city: 'Pallet',
    password: 'senha-forte',
  };

  beforeEach(() => {
    trainers = new InMemoryTrainerRepository();
    useCase = new BootstrapAdminUseCase(trainers, new FakeHashProvider());
  });

  it('cria um ADMIN com hash da senha', async () => {
    const trainer = await useCase.execute(input);
    expect(trainer.role).toBe('ADMIN');
    expect(trainer.passwordHash).toBe('hashed-senha-forte');
    expect(trainer.passwordHash).not.toBe(input.password);
    expect(trainers.trainers).toHaveLength(1);
  });

  it('não duplica administrador quando executado novamente', async () => {
    await useCase.execute(input);
    await expect(useCase.execute(input)).rejects.toBeInstanceOf(AppError);
    expect(trainers.trainers).toHaveLength(1);
  });

  it('não promove TRAINER preexistente nem redefine sua senha', async () => {
    const { Trainer } = await import('@domain/entities/trainer');
    const existing = new Trainer({
      id: 'existing',
      name: 'Treinador',
      email: input.email,
      city: 'Pallet',
      passwordHash: 'hash-original',
      role: 'TRAINER',
    });
    await trainers.create(existing);
    await expect(useCase.execute(input)).rejects.toMatchObject({
      statusCode: 409,
    });
    expect((await trainers.findById(existing.id))?.role).toBe('TRAINER');
    expect((await trainers.findById(existing.id))?.passwordHash).toBe('hash-original');
  });
});
