import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { prisma } from '@infrastructure/database/prisma/prisma';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { app } from '@main/app';

import { cleanTestDatabase, disconnectTestDatabase } from '../helpers/test-database';

const tokens = new JwtTokenProvider();
const route = '/api/v1/admin/stats';

async function createTrainer(role: 'TRAINER' | 'GYM_LEADER' | 'ADMIN', email: string) {
  return prisma.trainer.create({
    data: {
      name: 'Test',
      city: 'Pallet',
      email,
      passwordHash: 'fake-hash',
      role,
    },
  });
}

describe('GET /api/v1/admin/stats', () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });
  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('retorna 401 sem JWT', async () => {
    const response = await request(app).get(route);
    expect(response.status).toBe(401);
  });

  it.each(['TRAINER', 'GYM_LEADER'] as const)('retorna 403 para %s', async (role) => {
    const user = await createTrainer(role, `${role.toLowerCase()}@test.com`);
    const token = tokens.generate({ sub: user.id, role });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
  });

  it('retorna seis contagens corretas e não confunde capturas com histórico', async () => {
    const admin = await createTrainer('ADMIN', 'admin@test.com');
    const trainer = await createTrainer('TRAINER', 'trainer@test.com');
    await createTrainer('GYM_LEADER', 'leader@test.com');

    const base = {
      image: 'https://example.com/pokemon.png',
      hp: 40,
      attack: 30,
      defense: 30,
      types: ['normal'],
      level: 1,
    };
    await prisma.pokemon.create({
      data: { ...base, name: 'com-treinador', trainerId: trainer.id },
    });
    await prisma.pokemon.create({ data: { ...base, name: 'sem-treinador' } });

    const token = tokens.generate({ sub: admin.id, role: 'ADMIN' });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      totalAccounts: 3,
      totalTrainers: 1,
      totalGymLeaders: 1,
      totalAdmins: 1,
      totalPokemons: 2,
      totalCapturedPokemons: 1,
    });
  });

  it('retorna zero quando não há dados', async () => {
    const token = tokens.generate({ sub: 'admin-ficticio', role: 'ADMIN' });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      totalAccounts: 0,
      totalTrainers: 0,
      totalGymLeaders: 0,
      totalAdmins: 0,
      totalPokemons: 0,
      totalCapturedPokemons: 0,
    });
  });
});
