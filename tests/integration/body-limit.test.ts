import { describe, expect, it } from '@jest/globals';
import request from 'supertest';

import { app } from '@main/app';

describe('Limite do corpo das requisições', () => {
  it('deve rejeitar um corpo JSON maior que 10 KB', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'a'.repeat(10241) });
    expect(response.status).toBe(413);
    expect(response.body.statusCode).toBe(413);
  });

  it('deve rejeitar um formulário maior que 10 KB', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .type('form')
      .send({ name: 'a'.repeat(10241) });
    expect(response.status).toBe(413);
    expect(response.body.statusCode).toBe(413);
  });

  it('deve encaminhar um formulário pequeno para a validação de cadastro', async () => {
    const response = await request(app)
      .post('/api/v1/auth/register')
      .type('form')
      .send({ name: 'Ash' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([expect.objectContaining({ field: 'body.email' })]),
    );
  });
});
