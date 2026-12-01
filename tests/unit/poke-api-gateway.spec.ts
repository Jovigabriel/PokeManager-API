import { afterEach, describe, expect, it, jest } from '@jest/globals';
import axios, { AxiosError } from 'axios';

import { AppError } from '@domain/errors/app.error';
import { NotFoundError } from '@domain/errors/not-found.error';
import { PokeApiGateway } from '@infrastructure/providers/poke-api/PokeApiGateway';

describe('PokeApiGateway', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('converte a resposta HTTP 200 para os dados de um Pokémon', async () => {
    const get = jest.spyOn(axios, 'get').mockResolvedValue({
      status: 200,
      data: {
        name: 'pikachu',
        sprites: { front_default: 'https://example.com/pikachu.png' },
        stats: [
          { base_stat: 35, stat: { name: 'hp' } },
          { base_stat: 55, stat: { name: 'attack' } },
          { base_stat: 40, stat: { name: 'defense' } },
        ],
        types: [{ type: { name: 'electric' } }],
      },
    });

    const result = await new PokeApiGateway().findByName('PIKACHU');

    expect(result).toEqual({
      name: 'pikachu',
      image: 'https://example.com/pikachu.png',
      hp: 35,
      attack: 55,
      defense: 40,
      types: ['electric'],
    });
    expect(get).toHaveBeenCalledTimes(1);
    expect(get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/pikachu', {
      timeout: 3000,
    });
  });

  it('converte HTTP 404 em NotFoundError', async () => {
    const error = Object.assign(new AxiosError('Not Found', 'ERR_BAD_REQUEST'), {
      response: { status: 404 },
    });
    jest.spyOn(axios, 'get').mockRejectedValue(error);

    const result = new PokeApiGateway().findByName('missing');

    await expect(result).rejects.toBeInstanceOf(NotFoundError);
    await expect(result).rejects.toMatchObject({ statusCode: 404 });
  });

  it('converte timeout em AppError com status 503', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue(new AxiosError('Timeout', 'ECONNABORTED'));

    const result = new PokeApiGateway().findByName('pikachu');

    await expect(result).rejects.toBeInstanceOf(AppError);
    await expect(result).rejects.toMatchObject({
      statusCode: 503,
      message: 'A PokéAPI demorou demais para responder.',
    });
  });

  it('converte indisponibilidade de rede em AppError com status 503', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue(new AxiosError('Network Error', 'ERR_NETWORK'));

    const result = new PokeApiGateway().findByName('pikachu');

    await expect(result).rejects.toBeInstanceOf(AppError);
    await expect(result).rejects.toMatchObject({
      statusCode: 503,
      message: 'Serviço externo da PokéAPI indisponível.',
    });
  });
});
