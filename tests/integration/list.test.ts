
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
} from '@jest/globals';

import request from 'supertest';

import { app } from '@main/app';
import { prisma } from '@infrastructure/database/prisma/prisma';

import {
  cleanTestDatabase,
  disconnectTestDatabase,
} from '../helpers/test-database';

describe('GET /api/v1/pokemons', () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve retornar uma lista vazia quando não houver Pokémon', async () => {
    const response = await request(app).get('/api/v1/pokemons');

    expect(response.status).toBe(200);
    expect(response.body.data).toEqual([]);

    expect(response.body.meta).toEqual({
      page: 1,
      limit: 10,
      total: 0,
    });
  });

  it('deve listar os Pokémon cadastrados com paginação', async () => {
    await prisma.pokemon.createMany({
      data: [
        {
          name: 'pikachu',
          image: 'https://example.com/pikachu.png',
          hp: 35,
          attack: 55,
          defense: 40,
          level: 1,
          types: ['electric'],
        },
        {
          name: 'charmander',
          image: 'https://example.com/charmander.png',
          hp: 39,
          attack: 52,
          defense: 43,
          level: 1,
          types: ['fire'],
        },
      ],
    });

    const response = await request(app)
      .get('/api/v1/pokemons')
      .query({ page: 1, limit: 10 });

    expect(response.status).toBe(200);

    expect(response.body.data).toHaveLength(2);
    expect(response.body.meta).toEqual({
      page: 1,
      limit: 10,
      total: 2,
    });

    const names = response.body.data.map(
      (pokemon: { name: string }) => pokemon.name,
    );

    expect(names).toContain('pikachu');
    expect(names).toContain('charmander');
  });

  it('deve filtrar os Pokémon pelo tipo', async () => {
    await prisma.pokemon.createMany({
      data: [
        {
          name: 'pikachu',
          image: 'https://example.com/pikachu.png',
          hp: 35,
          attack: 55,
          defense: 40,
          level: 1,
          types: ['electric'],
        },
        {
          name: 'charmander',
          image: 'https://example.com/charmander.png',
          hp: 39,
          attack: 52,
          defense: 43,
          level: 1,
          types: ['fire'],
        },
      ],
    });

    const response = await request(app)
      .get('/api/v1/pokemons')
      .query({ type: 'electric' });

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0].name).toBe('pikachu');
    expect(response.body.meta.total).toBe(1);
  });
});
