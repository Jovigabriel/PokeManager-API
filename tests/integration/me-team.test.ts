import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { prisma } from '@infrastructure/database/prisma/prisma';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';
import { app } from '@main/app';

import { cleanTestDatabase, disconnectTestDatabase } from '../helpers/test-database';

const tokens = new JwtTokenProvider();
const route = '/api/v1/me/team';

async function createTrainer(email: string) {
  return prisma.trainer.create({
    data: {
      name: 'Test',
      city: 'Pallet',
      email,
      passwordHash: 'fake-hash',
      role: 'TRAINER',
    },
  });
}

describe('GET /api/v1/me/team', () => {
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

  it('retorna apenas os Pokémon do usuário autenticado', async () => {
    const me = await createTrainer('me@test.com');
    const other = await createTrainer('other@test.com');
    const base = {
      image: 'https://example.com/pokemon.png',
      hp: 40,
      attack: 30,
      defense: 30,
      types: ['normal'],
      level: 1,
    };
    const pokemon = await prisma.pokemon.create({
      data: { ...base, name: 'meu-pokemon', trainerId: me.id },
    });
    await prisma.pokemon.create({
      data: { ...base, name: 'outro-pokemon', trainerId: other.id },
    });
    const token = tokens.generate({ sub: me.id, role: 'TRAINER' });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(1);
    expect(response.body.data[0]).toEqual(
      expect.objectContaining({
        id: pokemon.id,
        name: 'meu-pokemon',
        trainerId: me.id,
      }),
    );
  });

  it('retorna array vazio se o treinador ainda não capturou Pokémon', async () => {
    const trainer = await createTrainer('empty@test.com');
    const token = tokens.generate({ sub: trainer.id, role: 'TRAINER' });
    const response = await request(app).get(route).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: [] });
  });
});
