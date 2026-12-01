import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { prisma } from '@infrastructure/database/prisma/prisma';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { app } from '@main/app';

import { cleanTestDatabase, disconnectTestDatabase } from '../helpers/test-database';

const tokenProvider = new JwtTokenProvider();
const route = '/api/v1/admin/trainers';

async function makeTrainer(role: 'ADMIN' | 'GYM_LEADER' | 'TRAINER', name = 'Ash') {
  return prisma.trainer.create({
    data: {
      name,
      city: 'Pallet',
      email: `${role.toLowerCase()}-${name.toLowerCase()}@test.com`,
      passwordHash: 'hash-ficticio-que-nao-deve-vazar',
      role,
    },
  });
}

describe('GET /api/v1/admin/trainers', () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('retorna 401 sem token', async () => {
    const response = await request(app).get(route);
    expect(response.status).toBe(401);
  });

  it.each(['TRAINER', 'GYM_LEADER'] as const)('retorna 403 para %s', async (role) => {
    const trainer = await makeTrainer(role);
    const token = tokenProvider.generate({ sub: trainer.id, role });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('permite ADMIN e devolve somente os cinco campos', async () => {
    const admin = await makeTrainer('ADMIN');
    await makeTrainer('TRAINER');
    const token = tokenProvider.generate({ sub: admin.id, role: 'ADMIN' });

    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({ page: 1, limit: 10, total: 2 });
    expect(response.body.data).toHaveLength(2);
    for (const entry of response.body.data) {
      expect(Object.keys(entry).sort()).toEqual(['id', 'name', 'email', 'city', 'role'].sort());
      expect(entry).not.toHaveProperty('passwordHash');
      expect(entry).not.toHaveProperty('createdAt');
    }
  });

  it('pagina os usuários e retorna 400 para paginação inválida', async () => {
    const admin = await makeTrainer('ADMIN');
    await makeTrainer('TRAINER', 'Brock');
    await makeTrainer('GYM_LEADER', 'Misty');
    const token = tokenProvider.generate({ sub: admin.id, role: 'ADMIN' });

    const response = await request(app)
      .get(route)
      .query({ page: 2, limit: 1 })
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.meta).toEqual({ page: 2, limit: 1, total: 3 });

    const invalid = await request(app)
      .get(route)
      .query({ page: 0, limit: 51 })
      .set('Authorization', `Bearer ${token}`);
    expect(invalid.status).toBe(400);
  });

  it('retorna lista vazia se não houver treinadores no banco', async () => {
    const token = tokenProvider.generate({
      sub: 'admin-de-teste',
      role: 'ADMIN',
    });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      data: [],
      meta: { page: 1, limit: 10, total: 0 },
    });
  });
});
