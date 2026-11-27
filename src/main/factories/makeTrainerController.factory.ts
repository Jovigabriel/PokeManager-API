import { CapturePokemonUseCase } from '@application/use-cases/capturePokemon';
import { DeleteTrainerUseCase } from '@application/use-cases/deleteTrainer';
import { GetTrainerTeamUseCase } from '@application/use-cases/getTrainerTeam';
import { ReleasePokemonUseCase } from '@application/use-cases/releasePokemon';
import { UpdateTrainerRoleUseCase } from '@application/use-cases/updateTrainerRole';

import { PrismaPokemonRepository } from '@infrastructure/database/prisma/repositories/PrismaPokemonRepository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/repositories/PrismaTrainerRepository';
import { TrainerController } from '@infrastructure/http/controllers/trainerController';

import { makePokeApiGateway } from './makePokeApiGateway.factory';

const trainerRepository = new PrismaTrainerRepository();
const pokemonRepository = new PrismaPokemonRepository();
const pokeApiGateway = makePokeApiGateway();

export function makeTrainerController(): TrainerController {
  const capturePokemonUseCase = new CapturePokemonUseCase(
    trainerRepository,
    pokemonRepository,
    pokeApiGateway,
  );

  const getTrainerTeamUseCase = new GetTrainerTeamUseCase(
    trainerRepository,
    pokemonRepository,
  );

  const deleteTrainerUseCase = new DeleteTrainerUseCase(trainerRepository);

  const releasePokemonUseCase = new ReleasePokemonUseCase(pokemonRepository);

  const updateTrainerRoleUseCase = new UpdateTrainerRoleUseCase(
    trainerRepository,
  );

  return new TrainerController(
    capturePokemonUseCase,
    getTrainerTeamUseCase,
    deleteTrainerUseCase,
    releasePokemonUseCase,
    updateTrainerRoleUseCase,
  );
}
