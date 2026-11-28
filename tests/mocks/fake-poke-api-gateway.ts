
import {
  IPokeApiGateway,
  PokeApiPokemonData,
} from '@domain/gateways/poke-api-gateway';

export class FakePokeApiGateway implements IPokeApiGateway {
  async findByName(name: string): Promise<PokeApiPokemonData> {
    return {
      name: name.toLowerCase(),
      image: `https://example.com/pokemon/${name}.png`,
      hp: 35,
      attack: 55,
      defense: 40,
      types: ['electric'],
    };
  }
}
