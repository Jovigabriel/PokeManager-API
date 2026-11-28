
import {
  beforeEach,
  describe,
  expect,
  it,
} from '@jest/globals';

import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeam';

import { NotFoundError } from '@domain/errors/not-found.error';

import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';

import { FakePokeApiGateway } from '../mocks/fake-poke-api-gateway';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('GetTrainerTeamUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let pokemonRepository: InMemoryPokemonRepository;
  let getTrainerTeamUseCase: GetTrainerTeamUseCase;
  let capturePokemonUseCase: CapturePokemonUseCase;
  let trainerId: string;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    pokemonRepository = new InMemoryPokemonRepository();

    const pokeApiGateway = new FakePokeApiGateway();

    const createTrainerUseCase = new CreateTrainerUseCase(
      trainerRepository,
    );

    const trainer = await createTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash.team@test.com',
      city: 'Pallet',
      passwordHash: 'hash-de-teste',
    });

    trainerId = trainer.id;

    getTrainerTeamUseCase = new GetTrainerTeamUseCase(
      trainerRepository,
      pokemonRepository,
    );

    capturePokemonUseCase = new CapturePokemonUseCase(
      trainerRepository,
      pokemonRepository,
      pokeApiGateway,
    );
  });

  it('deve retornar um time vazio para treinador sem Pokémon', async () => {
    const team = await getTrainerTeamUseCase.execute({
      trainerId,
    });

    expect(team).toEqual([]);
  });

  it('deve listar os Pokémon capturados pelo treinador', async () => {
    await capturePokemonUseCase.execute({
      trainerId,
      pokemonName: 'Pikachu',
    });

    await capturePokemonUseCase.execute({
      trainerId,
      pokemonName: 'Bulbasaur',
    });

    const team = await getTrainerTeamUseCase.execute({
      trainerId,
    });

    expect(team).toHaveLength(2);

    const names = team.map((pokemon) => pokemon.name);

    expect(names).toContain('pikachu');
    expect(names).toContain('bulbasaur');

    expect(
      team.every((pokemon) => pokemon.trainerId === trainerId),
    ).toBe(true);
  });

  it('não deve consultar o time de um treinador inexistente', async () => {
    await expect(
      getTrainerTeamUseCase.execute({
        trainerId: 'treinador-inexistente',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });
});
