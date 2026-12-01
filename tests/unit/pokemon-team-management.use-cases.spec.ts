import { beforeEach, describe, expect, it } from '@jest/globals';

import { CreatePokemonUseCase } from '@application/use-cases/createPokemon';
import { UpdatePokemonLevelUseCase } from '@application/use-cases/updatePokemonLevel';
import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';

import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';

import { NotFoundError } from '@domain/errors/not-found.error';
import { AppError } from '@domain/errors/app.error';

const sample = (id: string, trainerId: string | null) => ({
  id,
  name: 'pikachu',
  image: 'https://example.com/pikachu.png',
  hp: 35,
  attack: 55,
  defense: 40,
  types: ['electric'],
  trainerId,
});

describe('Gerenciamento do time Pokémon', () => {
  let repo: InMemoryPokemonRepository;
  let create: CreatePokemonUseCase;
  let level: UpdatePokemonLevelUseCase;
  let release: ReleasePokemonUseCase;

  beforeEach(() => {
    repo = new InMemoryPokemonRepository();

    create = new CreatePokemonUseCase(repo);
    level = new UpdatePokemonLevelUseCase(repo);
    release = new ReleasePokemonUseCase(repo);
  });

  it('atualiza nível do Pokémon', async () => {
    await create.execute(sample('pk-1', 'ash'));

    const pokemon = await level.execute({
      id: 'pk-1',
      level: 15,
    });

    expect(pokemon.level).toBe(15);

    expect((await repo.findById('pk-1'))?.level).toBe(15);
  });

  it('não atualiza nível de Pokémon inexistente', async () => {
    await expect(
      level.execute({
        id: 'missing',
        level: 3,
      }),
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it.each([0, -3])('rejeita nível inválido %i', async (invalidLevel) => {
    await create.execute(sample('pk-1', 'ash'));

    await expect(
      level.execute({
        id: 'pk-1',
        level: invalidLevel,
      }),
    ).rejects.toThrow('Pokemon level must be greater than zero');

    expect((await repo.findById('pk-1'))?.level).toBe(1);
  });

  it('permite ao dono liberar um Pokémon', async () => {
    await create.execute(sample('pk-1', 'ash'));

    await release.execute({
      trainerId: 'ash',
      currentUserRole: 'TRAINER',
      captureId: 'pk-1',
    });

    expect(await repo.findById('pk-1')).toBeNull();
  });

  it('não libera Pokémon inexistente', async () => {
    await expect(
      release.execute({
        trainerId: 'ash',
        currentUserRole: 'TRAINER',
        captureId: 'missing',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('não permite liberar Pokémon de outro treinador', async () => {
    await create.execute(sample('pk-1', 'ash'));

    await expect(
      release.execute({
        trainerId: 'misty',
        currentUserRole: 'TRAINER',
        captureId: 'pk-1',
      }),
    ).rejects.toMatchObject({
      statusCode: 403,
    });

    expect(await repo.findById('pk-1')).not.toBeNull();
  });

  it('não permite liberar Pokémon sem dono como se fosse seu', async () => {
    await create.execute(sample('pk-1', null));

    await expect(
      release.execute({
        trainerId: 'ash',
        currentUserRole: 'TRAINER',
        captureId: 'pk-1',
      }),
    ).rejects.toBeInstanceOf(AppError);

    expect(await repo.findById('pk-1')).not.toBeNull();
  });

  it('ADMIN pode liberar Pokémon de outro treinador', async () => {
    await create.execute(sample('pk-admin', 'ash'));

    await release.execute({
      trainerId: 'admin-user',
      currentUserRole: 'ADMIN',
      captureId: 'pk-admin',
    });

    expect(await repo.findById('pk-admin')).toBeNull();
  });

  it('GYM_LEADER não pode liberar Pokémon de outro treinador', async () => {
    await create.execute(sample('pk-gym', 'ash'));

    await expect(
      release.execute({
        trainerId: 'gym-user',
        currentUserRole: 'GYM_LEADER',
        captureId: 'pk-gym',
      }),
    ).rejects.toMatchObject({ statusCode: 403 });

    expect(await repo.findById('pk-gym')).not.toBeNull();
  });
});
