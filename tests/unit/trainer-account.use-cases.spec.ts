import { beforeEach, describe, expect, it } from '@jest/globals';

import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { DeleteTrainerUseCase } from '@application/use-cases/deleteTrainer';
import { UpdateTrainerRoleUseCase } from '@application/use-cases/updateTrainerRole';

import { GetCurrentTrainerUseCase } from '@application/use-cases/auth/getCurrentTrainer';
import { LogoutTrainerUseCase } from '@application/use-cases/auth/logoutTrainer';

import { NotFoundError } from '@domain/errors/not-found.error';
import { AppError } from '@domain/errors/app.error';
import { Trainer } from '@domain/entities/trainer';

import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';
import { InMemoryRefreshTokenRepository } from '../mocks/in-memory-refresh-token-repository';

describe('Gerenciamento da conta do treinador', () => {
  let trainers: InMemoryTrainerRepository;
  let tokens: InMemoryRefreshTokenRepository;
  let trainerId: string;

  beforeEach(async () => {
    trainers = new InMemoryTrainerRepository();
    tokens = new InMemoryRefreshTokenRepository();

    const trainer = await new CreateTrainerUseCase(trainers).execute({
      name: 'Ash',
      email: 'ash@teste.com',
      city: 'Pallet',
      passwordHash: 'hash',
    });

    trainerId = trainer.id;
  });

  it('consulta dados do treinador autenticado', async () => {
    const result = await new GetCurrentTrainerUseCase(trainers).execute(trainerId);

    expect(result).toStrictEqual({
      id: trainerId,
      name: 'Ash',
      email: 'ash@teste.com',
      city: 'Pallet',
      role: 'TRAINER',
    });
    expect(result).not.toHaveProperty('passwordHash');
    expect(result).not.toHaveProperty('password');
  });

  it('rejeita consulta de treinador inexistente', async () => {
    await expect(new GetCurrentTrainerUseCase(trainers).execute('missing')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  async function addActor(role: 'TRAINER' | 'GYM_LEADER' | 'ADMIN'): Promise<string> {
    const actor = new Trainer({
      id: `actor-${role}`,
      name: 'Responsável',
      email: `${role.toLowerCase()}@teste.com`,
      city: 'Pallet',
      passwordHash: 'hash',
      role,
    });
    await trainers.create(actor);
    return actor.id;
  }

  it('altera papel de treinador para líder de ginásio', async () => {
    const actorId = await addActor('ADMIN');
    const result = await new UpdateTrainerRoleUseCase(trainers).execute({
      actorId,
      trainerId,
      role: 'GYM_LEADER',
    });

    expect(result.role).toBe('GYM_LEADER');

    expect((await trainers.findById(trainerId))?.role).toBe('GYM_LEADER');
  });

  it('rejeita alteração de papel de treinador inexistente', async () => {
    const actorId = await addActor('ADMIN');
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId,
        trainerId: 'missing',
        role: 'ADMIN',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('GYM_LEADER não pode promover TRAINER a GYM_LEADER', async () => {
    const actorId = await addActor('GYM_LEADER');
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId,
        trainerId,
        role: 'GYM_LEADER',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect((await trainers.findById(trainerId))?.role).toBe('TRAINER');
  });

  it('GYM_LEADER não pode rebaixar outro líder para TRAINER', async () => {
    const adminId = await addActor('ADMIN');
    const leaderId = await addActor('GYM_LEADER');
    await new UpdateTrainerRoleUseCase(trainers).execute({
      actorId: adminId,
      trainerId,
      role: 'GYM_LEADER',
    });
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId: leaderId,
        trainerId,
        role: 'TRAINER',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect((await trainers.findById(trainerId))?.role).toBe('GYM_LEADER');
  });

  it('GYM_LEADER não pode atribuir ADMIN', async () => {
    const actorId = await addActor('GYM_LEADER');
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId,
        trainerId,
        role: 'ADMIN',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect((await trainers.findById(trainerId))?.role).toBe('TRAINER');
  });

  it('GYM_LEADER não pode alterar perfil de ADMIN existente', async () => {
    const actorId = await addActor('GYM_LEADER');
    const targetAdminId = await addActor('ADMIN');
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId,
        trainerId: targetAdminId,
        role: 'TRAINER',
      }),
    ).rejects.toBeInstanceOf(AppError);
    expect((await trainers.findById(targetAdminId))?.role).toBe('ADMIN');
  });

  it('ADMIN pode atribuir ADMIN', async () => {
    const actorId = await addActor('ADMIN');
    const result = await new UpdateTrainerRoleUseCase(trainers).execute({
      actorId,
      trainerId,
      role: 'ADMIN',
    });
    expect(result.role).toBe('ADMIN');
  });

  it('TRAINER não pode alterar perfis mesmo se o caso de uso for chamado diretamente', async () => {
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId: trainerId,
        trainerId,
        role: 'GYM_LEADER',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('não aceita solicitante inexistente', async () => {
    await expect(
      new UpdateTrainerRoleUseCase(trainers).execute({
        actorId: 'missing-actor',
        trainerId,
        role: 'ADMIN',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it('exclui treinador existente', async () => {
    await new DeleteTrainerUseCase(trainers).execute({
      trainerId,
    });

    expect(await trainers.findById(trainerId)).toBeNull();
  });

  it('logout remove refresh token encontrado', async () => {
    await tokens.create({
      token: 'old-token',
      trainerId,
      expiresAt: new Date(Date.now() + 60_000),
    });

    await new LogoutTrainerUseCase(tokens).execute('old-token');

    expect(await tokens.findByToken('old-token')).toBeNull();
  });

  it('logout não falha com token inexistente', async () => {
    await expect(new LogoutTrainerUseCase(tokens).execute('missing')).resolves.toBeUndefined();

    expect(tokens.tokens).toHaveLength(0);
  });
});
