import { SearchPokemonUseCase } from '@application/use-cases/searchPokemon';

import { PokedexController } from '@infrastructure/http/controllers/pokedexController';

import { makePokeApiGateway } from './makePokeApiGateway.factory';

export function makePokedexController(): PokedexController {
  const pokeApiGateway = makePokeApiGateway();

  const searchPokemonUseCase = new SearchPokemonUseCase(pokeApiGateway);

  return new PokedexController(searchPokemonUseCase);
}
