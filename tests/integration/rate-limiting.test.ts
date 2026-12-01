import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { app } from '@main/app';

import { cleanTestDatabase, disconnectTestDatabase } from '../helpers/test-database';

describe('Rate limiting de autenticação', () => {
  beforeAll(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve bloquear a sexta tentativa de login e também a renovação no mesmo IP', async () => {
    const credentials = { email: 'rate-limit@test.com', password: 'pikachu123' };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await request(app).post('/api/v1/auth/login').send(credentials);
      expect(response.status).toBe(401);
    }

    const blocked = await request(app).post('/api/v1/auth/login').send(credentials);
    expect(blocked.status).toBe(429);
    expect(blocked.body.statusCode).toBe(429);
    expect(blocked.headers['retry-after']).toBeDefined();

    const refresh = await request(app).post('/api/v1/auth/refresh-token');
    expect(refresh.status).toBe(429);
    expect(refresh.body.statusCode).toBe(429);
  });
});
