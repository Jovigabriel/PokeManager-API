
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

describe('POST /api/v1/auth/register', () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve cadastrar um treinador e retornar HTTP 201', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ash Ketchum',
        email: 'ash.integration@test.com',
        city: 'Pallet',
        password: 'pikachu123',
      });

    expect(response.status).toBe(201);

    expect(response.body).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        name: 'Ash Ketchum',
        email: 'ash.integration@test.com',
        city: 'Pallet',
        role: 'TRAINER',
      }),
    );

    expect(response.body).not.toHaveProperty('password');
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('deve retornar HTTP 409 para e-mail duplicado', async () => {
    const trainer = {
      name: 'Misty',
      email: 'misty.integration@test.com',
      city: 'Cerulean',
      password: 'staryu123',
    };

    const firstResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(trainer);

    expect(firstResponse.status).toBe(201);

    const secondResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(trainer);

    expect(secondResponse.status).toBe(409);
  });

  it('deve retornar HTTP 400 para dados inválidos', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: '',
        email: 'email-invalido',
        city: '',
        password: '123',
      });

    expect(response.status).toBe(400);
  });
});
