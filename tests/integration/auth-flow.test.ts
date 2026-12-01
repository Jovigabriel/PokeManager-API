import { afterAll, beforeEach, describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { app } from '@main/app';

import { cleanTestDatabase, disconnectTestDatabase } from '../helpers/test-database';

function refreshCookie(headers: string | string[] | undefined): string {
  const cookies = typeof headers === 'string' ? [headers] : (headers ?? []);
  const cookie = cookies.find((value) => value.startsWith('refreshToken='));

  if (!cookie) {
    throw new Error('Cookie refreshToken não encontrado.');
  }

  expect(cookie).toContain('HttpOnly');
  return cookie.split(';')[0];
}

describe('Ciclo de vida da sessão', () => {
  beforeEach(async () => {
    await cleanTestDatabase();
  });

  afterAll(async () => {
    await disconnectTestDatabase();
  });

  it('deve cadastrar, autenticar, renovar e encerrar a sessão com segurança', async () => {
    const credentials = { email: 'ash.flow@test.com', password: 'pikachu123' };
    const registered = await request(app)
      .post('/api/v1/auth/register')
      .send({ ...credentials, name: 'Ash Ketchum', city: 'Pallet' });

    expect(registered.status).toBe(201);
    expect(registered.body.role).toBe('TRAINER');
    expect(registered.body).not.toHaveProperty('password');
    expect(registered.body).not.toHaveProperty('passwordHash');

    const login = await request(app).post('/api/v1/auth/login').send(credentials);
    expect(login.status).toBe(200);
    const accessToken: string = login.body.accessToken;
    expect(accessToken).toEqual(expect.any(String));
    const oldCookie = refreshCookie(login.headers['set-cookie']);

    const profile = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(profile.status).toBe(200);
    expect(profile.body.id).toBe(registered.body.id);
    expect(profile.body.email).toBe(credentials.email);
    expect(profile.body).not.toHaveProperty('password');
    expect(profile.body).not.toHaveProperty('passwordHash');

    const refreshed = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', oldCookie);
    expect(refreshed.status).toBe(200);
    const renewedToken: string = refreshed.body.accessToken;
    expect(renewedToken).toEqual(expect.any(String));
    expect(renewedToken).not.toBe(accessToken);
    const newCookie = refreshCookie(refreshed.headers['set-cookie']);
    expect(newCookie).not.toBe(oldCookie);

    const reused = await request(app).post('/api/v1/auth/refresh-token').set('Cookie', oldCookie);
    expect(reused.status).toBe(401);

    const renewedProfile = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${renewedToken}`);
    expect(renewedProfile.status).toBe(200);
    expect(renewedProfile.body.id).toBe(registered.body.id);

    const logout = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${renewedToken}`)
      .set('Cookie', newCookie);
    expect(logout.status).toBe(204);
    expect(refreshCookie(logout.headers['set-cookie'])).toBe('refreshToken=');

    const revoked = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${renewedToken}`);
    expect(revoked.status).toBe(401);

    const afterLogout = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', newCookie);
    expect(afterLogout.status).toBe(401);
  });
});
