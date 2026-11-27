import { NotFoundError } from '@domain/errors/not-found.error';
import {
  IPokeApiGateway,
  PokeApiPokemonData,
} from '@domain/gateways/poke-api-gateway';

const pokemons: PokeApiPokemonData[] = [
  {
    name: 'pikachu',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
    hp: 35,
    attack: 55,
    defense: 40,
    types: ['electric'],
  },
  {
    name: 'bulbasaur',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
    hp: 45,
    attack: 49,
    defense: 49,
    types: ['grass', 'poison'],
  },
  {
    name: 'charmander',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/4.png',
    hp: 39,
    attack: 52,
    defense: 43,
    types: ['fire'],
  },
  {
    name: 'squirtle',
    image:
      'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/7.png',
    hp: 44,
    attack: 48,
    defense: 65,
    types: ['water'],
  },
];

export class InMemoryPokemonGateway implements IPokeApiGateway {
  async findByName(name: string): Promise<PokeApiPokemonData> {
    const pokemon = pokemons.find((item) => item.name === name.toLowerCase());

    if (!pokemon) {
      throw new NotFoundError('Pokémon não encontrado no gateway local.');
    }

    return pokemon;
  }
}
