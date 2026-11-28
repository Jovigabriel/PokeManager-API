
import {
  beforeEach,
  describe,
  expect,
  it,
} from '@jest/globals';

import { CreatePokemonUseCase } from '@application/use-cases/createPokemon';
import { DeletePokemonUseCase } from '@application/use-cases/deletePokemon';
import { GetPokemonByIdUseCase } from '@application/use-cases/getPokemonById';
import { SearchPokemonUseCase } from '@application/use-cases/searchPokemon';
import { UpdatePokemonUseCase } from '@application/use-cases/updatePokemon';

import { ConflictError } from '@domain/errors/conflict.error';
import { NotFoundError } from '@domain/errors/not-found.error';
import { AppError } from '@domain/errors/app.error';

import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';

import { FakePokeApiGateway } from '../mocks/fake-poke-api-gateway';

const data = (
  id: string,
  trainerId: string | null = null,
) => ({
  id,
  name: 'pikachu',
  image: 'https://example.com/pikachu.png',
  hp: 35,
  attack: 55,
  defense: 40,
  types: ['electric'],
  trainerId,
});

describe('Catálogo Pokémon — casos de uso', () => {
  let repo: InMemoryPokemonRepository;
  let create: CreatePokemonUseCase;
  let get: GetPokemonByIdUseCase;
  let update: UpdatePokemonUseCase;
  let remove: DeletePokemonUseCase;

  beforeEach(() => {
    repo = new InMemoryPokemonRepository();

    create = new CreatePokemonUseCase(repo);
    get = new GetPokemonByIdUseCase(repo);
    update = new UpdatePokemonUseCase(repo);
    remove = new DeletePokemonUseCase(repo);
  });

  it('cria um Pokémon sem treinador', async () => {
    const pokemon = await create.execute(data('pk-1'));

    expect(pokemon.level).toBe(1);
    expect(pokemon.trainerId).toBeNull();

    expect(await repo.findById('pk-1')).toBe(pokemon);
  });

  it('cria um Pokémon associado a treinador com vaga no time', async () => {
    const pokemon = await create.execute(
      data('pk-1', 'ash'),
    );

    expect(pokemon.trainerId).toBe('ash');
    expect(await repo.countByTrainerId('ash')).toBe(1);
  });

  it('impede cadastro com ID duplicado', async () => {
    await create.execute(data('pk-1'));

    await expect(
      create.execute(data('pk-1')),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(await repo.findAll()).toHaveLength(1);
  });

  it('impede adicionar o sétimo Pokémon a um treinador', async () => {
    for (let i = 0; i < 6; i++) {
      await create.execute(
        data(`pk-${i}`, 'ash'),
      );
    }

    await expect(
      create.execute(data('pk-6', 'ash')),
    ).rejects.toBeInstanceOf(ConflictError);

    expect(await repo.countByTrainerId('ash')).toBe(6);
  });

  it('busca Pokémon existente por ID', async () => {
    await create.execute(data('pk-1'));

    const pokemon = await get.execute({ id: 'pk-1' });

    expect(pokemon.name).toBe('pikachu');
  });

  it('retorna 404 ao buscar ID inexistente', async () => {
    try {
      await get.execute({ id: 'missing' });

      throw new Error(
        'Era esperado erro de não encontrado',
      );
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);

      expect(
        (error as AppError).statusCode,
      ).toBe(404);
    }
  });

  it('atualiza os dados de um Pokémon', async () => {
    await create.execute(data('pk-1'));

    const updated = await update.execute({
      id: 'pk-1',
      data: {
        name: 'raichu',
        image: 'https://example.com/raichu.png',
        hp: 60,
        attack: 90,
        defense: 55,
        types: ['electric'],
        trainerId: 'ash',
      },
    });

    expect(updated.id).toBe('pk-1');
    expect(updated.name).toBe('raichu');
    expect(updated.hp).toBe(60);

    expect(
      (await repo.findById('pk-1'))?.name,
    ).toBe('raichu');
  });

  it('não atualiza Pokémon inexistente', async () => {
    await expect(
      update.execute({
        id: 'missing',
        data: data('unused'),
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('não permite atualização com HP inválido', async () => {
    await create.execute(data('pk-1'));

    await expect(
      update.execute({
        id: 'pk-1',
        data: {
          ...data('pk-1'),
          hp: 0,
        },
      }),
    ).rejects.toThrow(
      'Pokemon HP must be greater than zero',
    );

    expect(
      (await repo.findById('pk-1'))?.hp,
    ).toBe(35);
  });

  it('exclui Pokémon existente', async () => {
    await create.execute(data('pk-1'));

    await remove.execute({ id: 'pk-1' });

    expect(await repo.findById('pk-1')).toBeNull();
  });

  it('retorna 404 ao excluir Pokémon inexistente', async () => {
    await expect(
      remove.execute({ id: 'missing' }),
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('consulta Pokémon externo usando gateway falso', async () => {
    const search = new SearchPokemonUseCase(
      new FakePokeApiGateway(),
    );

    const result = await search.execute({
      name: 'PIKACHU',
    });

    expect(result.name).toBe('pikachu');
    expect(result.types).toEqual(['electric']);
  });
});
