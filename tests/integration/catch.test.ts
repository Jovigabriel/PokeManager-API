
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
} from '@jest/globals';

import request from 'supertest';

import { app } from '@main/app';

import {
  cleanTestDatabase,
  disconnectTestDatabase,
} from '../helpers/test-database';

describe('POST /api/v1/me/team/catch', () => {
  let accessToken: string;

  beforeEach(async () => {
    await cleanTestDatabase();

    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ash Ketchum',
        email: 'ash.catch@test.com',
        city: 'Pallet',
        password: 'pikachu123',
      });

    expect(registerResponse.status).toBe(201);

    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'ash.catch@test.com',
        password: 'pikachu123',
      });

    expect(loginResponse.status).toBe(200);

    accessToken = loginResponse.body.accessToken as string;
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve capturar um Pokémon com sucesso', async () => {
    const response = await request(app)
      .post('/api/v1/me/team/catch')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        pokemonName: 'pikachu',
      });

    expect(response.status).toBe(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: 'pikachu',
        level: 1,
        trainerId: expect.any(String),
      }),
    );
  });

  it('deve retornar HTTP 401 sem autenticação', async () => {
    const response = await request(app)
      .post('/api/v1/me/team/catch')
      .send({
        pokemonName: 'pikachu',
      });

    expect(response.status).toBe(401);
  });

  it('deve impedir a captura do sétimo Pokémon', async () => {
    const pokemonNames = [
      'pikachu',
      'bulbasaur',
      'charmander',
      'squirtle',
      'pikachu',
      'bulbasaur',
    ];

    for (const pokemonName of pokemonNames) {
      const response = await request(app)
        .post('/api/v1/me/team/catch')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ pokemonName });

      expect(response.status).toBe(201);
    }

    const seventhResponse = await request(app)
      .post('/api/v1/me/team/catch')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        pokemonName: 'charmander',
      });

    expect(seventhResponse.status).toBe(409);
  });
});
