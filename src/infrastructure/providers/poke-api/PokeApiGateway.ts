import axios from 'axios';

import { NotFoundError } from '@domain/errors/not-found.error';
import { AppError } from '@domain/errors/app.error';
import { IPokeApiGateway, PokeApiPokemonData } from '@domain/gateways/poke-api-gateway';

interface PokeApiResponse {
  name: string;
  sprites: {
    front_default: string | null;
  };
  stats: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  types: {
    type: {
      name: string;
    };
  }[];
}

export class PokeApiGateway implements IPokeApiGateway {
  constructor(private readonly baseUrl = 'https://pokeapi.co/api/v2') {}

  async findByName(name: string): Promise<PokeApiPokemonData> {
    try {
      const response = await axios.get<PokeApiResponse>(
        `${this.baseUrl.replace(/\/+$/, '')}/pokemon/${name.toLowerCase()}`,
        {
          timeout: 3000,
        },
      );

      const data = response.data;

      const hp = data.stats.find((item) => item.stat.name === 'hp')?.base_stat ?? 0;

      const attack = data.stats.find((item) => item.stat.name === 'attack')?.base_stat ?? 0;

      const defense = data.stats.find((item) => item.stat.name === 'defense')?.base_stat ?? 0;

      const types = data.types.map((item) => item.type.name);

      return {
        name: data.name,
        image: data.sprites.front_default ?? '',
        hp,
        attack,
        defense,
        types,
      };
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          throw new NotFoundError('Pokémon não encontrado na PokéAPI.');
        }

        if (error.code === 'ECONNABORTED') {
          throw new AppError('A PokéAPI demorou demais para responder.', 503);
        }

        throw new AppError('Serviço externo da PokéAPI indisponível.', 503);
      }

      throw error;
    }
  }
}
