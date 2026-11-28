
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

describe('POST /api/v1/auth/login', () => {
  beforeEach(async () => {
    await cleanTestDatabase();

    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Ash Ketchum',
        email: 'ash.login@test.com',
        city: 'Pallet',
        password: 'pikachu123',
      });

    expect(response.status).toBe(201);
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve realizar login e retornar um access token', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'ash.login@test.com',
        password: 'pikachu123',
      });

    expect(response.status).toBe(200);

    expect(response.body.accessToken).toEqual(
      expect.any(String),
    );

    expect(response.body.accessToken.split('.')).toHaveLength(3);
  });

  it('deve enviar o refresh token em um cookie HttpOnly', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'ash.login@test.com',
        password: 'pikachu123',
      });

    expect(response.status).toBe(200);

    const cookies = response.headers['set-cookie'];

    expect(cookies).toBeDefined();

    const cookieHeader = String(cookies);

    expect(cookieHeader).toContain('refreshToken=');
    expect(cookieHeader).toContain('HttpOnly');
  });

  it('deve retornar HTTP 401 para senha incorreta', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'ash.login@test.com',
        password: 'senha-incorreta',
      });

    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty('accessToken');
  });

  it('deve retornar HTTP 401 para e-mail inexistente', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'desconhecido@test.com',
        password: 'pikachu123',
      });

    expect(response.status).toBe(401);
    expect(response.body).not.toHaveProperty('accessToken');
  });

  it('deve retornar HTTP 400 para dados inválidos', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'email-invalido',
        password: '',
      });

    expect(response.status).toBe(400);
  });
});
