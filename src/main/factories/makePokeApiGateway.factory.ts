import { IPokeApiGateway } from '@domain/gateways/poke-api-gateway';

import { InMemoryPokemonGateway } from '@infrastructure/providers/poke-api/InMemoryPokemonGateway';
import { PokeApiGateway } from '@infrastructure/providers/poke-api/PokeApiGateway';

import { env } from '@main/config/env';

export function makePokeApiGateway(): IPokeApiGateway {
  if (!env.USE_EXTERNAL_API) {
    return new InMemoryPokemonGateway();
  }

  return new PokeApiGateway(env.POKE_API_BASE_URL);
}
