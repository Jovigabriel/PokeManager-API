
import { describe, expect, it } from '@jest/globals';
import { Trainer, TrainerProps } from '@domain/entities/trainer';

const valid = (
  overrides: Partial<TrainerProps> = {},
): TrainerProps => ({
  id: 'ash-id',
  name: 'Ash',
  email: 'ash@test.com',
  city: 'Pallet',
  passwordHash: 'hashed-secret',
  role: 'TRAINER',
  ...overrides,
});

describe('Trainer — regras da entidade', () => {
  it('cria treinador e disponibiliza seus dados', () => {
    const trainer = new Trainer(valid());

    expect(trainer.id).toBe('ash-id');
    expect(trainer.name).toBe('Ash');
    expect(trainer.email).toBe('ash@test.com');
    expect(trainer.city).toBe('Pallet');
    expect(trainer.passwordHash).toBe('hashed-secret');
    expect(trainer.role).toBe('TRAINER');
  });

  it.each(['', ' ', '\t'])(
    'rejeita nome em branco (%p)',
    (name) => {
      expect(() => new Trainer(valid({ name }))).toThrow(
        'O nome do treinador é obrigatório.',
      );
    },
  );

  it.each(['', ' ', '\t'])(
    'rejeita email em branco (%p)',
    (email) => {
      expect(() => new Trainer(valid({ email }))).toThrow(
        'O e-mail do treinador é obrigatório.',
      );
    },
  );

  it.each(['', ' ', '\t'])(
    'rejeita cidade em branco (%p)',
    (city) => {
      expect(() => new Trainer(valid({ city }))).toThrow(
        'A cidade do treinador é obrigatória.',
      );
    },
  );

  it.each(['', ' ', '\t'])(
    'rejeita hash em branco (%p)',
    (passwordHash) => {
      expect(() => new Trainer(valid({ passwordHash }))).toThrow(
        'A senha do treinador é obrigatória.',
      );
    },
  );

  it('aceita papel de líder de ginásio', () => {
    const trainer = new Trainer(
      valid({ role: 'GYM_LEADER' }),
    );

    expect(trainer.role).toBe('GYM_LEADER');
  });
});
