import { beforeEach, describe, expect, it } from '@jest/globals';
import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { ConflictError } from '@domain/errors/conflict.error';
import { NotFoundError } from '@domain/errors/not-found.error';
import { InMemoryPokemonRepository } from '@infrastructure/database/in-memory/InMemoryPokemonRepository';
import { FakePokeApiGateway } from '../mocks/fake-poke-api-gateway';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('CapturePokemonUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let pokemonRepository: InMemoryPokemonRepository;
  let pokeApiGateway: FakePokeApiGateway;

  let capturePokemonUseCase: CapturePokemonUseCase;
  let trainerId: string;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    pokemonRepository = new InMemoryPokemonRepository();
    pokeApiGateway = new FakePokeApiGateway();

    const createTrainerUseCase = new CreateTrainerUseCase(
      trainerRepository,
    );

    const trainer = await createTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      passwordHash: 'hash-de-teste',
    });

    trainerId = trainer.id;

    capturePokemonUseCase = new CapturePokemonUseCase(
      trainerRepository,
      pokemonRepository,
      pokeApiGateway,
    );
  });

  it('deve capturar um Pokémon com sucesso', async () => {
    // Arrange e Act
    const pokemon = await capturePokemonUseCase.execute({
      trainerId,
      pokemonName: 'Pikachu',
    });

    // Assert
    expect(pokemon.id).toBeDefined();
    expect(pokemon.name).toBe('pikachu');
    expect(pokemon.trainerId).toBe(trainerId);
    expect(pokemon.level).toBe(1);

    const capturedPokemons =
      await pokemonRepository.findByTrainerId(trainerId);

    expect(capturedPokemons).toHaveLength(1);
    expect(capturedPokemons[0].id).toBe(pokemon.id);
  });

  it('não deve permitir capturar mais de seis Pokémon', async () => {
    // Arrange: capturar seis Pokémon
    const pokemonNames = [
      'Pikachu',
      'Bulbasaur',
      'Charmander',
      'Squirtle',
      'Pidgey',
      'Eevee',
    ];

    for (const pokemonName of pokemonNames) {
      await capturePokemonUseCase.execute({
        trainerId,
        pokemonName,
      });
    }

    const countBefore =
      await pokemonRepository.countByTrainerId(trainerId);

    expect(countBefore).toBe(6);

    // Act e Assert: tentar capturar o sétimo
    await expect(
      capturePokemonUseCase.execute({
        trainerId,
        pokemonName: 'Snorlax',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    // O sétimo Pokémon não deve ser salvo
    const countAfter =
      await pokemonRepository.countByTrainerId(trainerId);

    expect(countAfter).toBe(6);
  });

  it('não deve capturar Pokémon para treinador inexistente', async () => {
    // Act e Assert
    await expect(
      capturePokemonUseCase.execute({
        trainerId: 'treinador-inexistente',
        pokemonName: 'Pikachu',
      }),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(pokemonRepository.items).toHaveLength(0);
  });
});
