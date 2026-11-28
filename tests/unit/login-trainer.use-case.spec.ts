import {
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import { LoginTrainerUseCase } from '@application/use-cases/auth/loginTrainer';
import { RegisterTrainerUseCase } from '@application/use-cases/auth/registerTrainer';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';

import { FakeHashProvider } from '../mocks/fake-hash-provider';
import { FakeTokenProvider } from '../mocks/fake-token-provider';
import { InMemoryRefreshTokenRepository } from '../mocks/in-memory-refresh-token-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

jest.mock('@main/config/env', () => ({
  env: {
    REFRESH_TOKEN_EXPIRES_DAYS: 7,
  },
}));

describe('LoginTrainerUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let hashProvider: FakeHashProvider;
  let tokenProvider: FakeTokenProvider;
  let refreshTokenRepository: InMemoryRefreshTokenRepository;

  let loginTrainerUseCase: LoginTrainerUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    hashProvider = new FakeHashProvider();
    tokenProvider = new FakeTokenProvider();

    refreshTokenRepository =
      new InMemoryRefreshTokenRepository();

    const registerTrainerUseCase = new RegisterTrainerUseCase(
      trainerRepository,
      hashProvider,
    );

    await registerTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash@test.com',
      city: 'Pallet',
      password: 'pikachu123',
    });

    loginTrainerUseCase = new LoginTrainerUseCase(
      trainerRepository,
      hashProvider,
      tokenProvider,
      refreshTokenRepository,
    );
  });

  it('deve realizar login com credenciais corretas', async () => {
    // Act
    const result = await loginTrainerUseCase.execute({
      email: 'ash@test.com',
      password: 'pikachu123',
    });

    // Assert
    expect(result.accessToken).toBeDefined();
    expect(result.refreshToken).toBeDefined();

    expect(result.accessToken).toContain('fake-token-');

    expect(refreshTokenRepository.tokens).toHaveLength(1);

    expect(refreshTokenRepository.tokens[0].token).toBe(
      result.refreshToken,
    );

    expect(
      refreshTokenRepository.tokens[0].trainerId,
    ).toBe(trainerRepository.trainers[0].id);

    expect(
      refreshTokenRepository.tokens[0].expiresAt.getTime(),
    ).toBeGreaterThan(Date.now());
  });

  it('não deve realizar login com senha incorreta', async () => {
    await expect(
      loginTrainerUseCase.execute({
        email: 'ash@test.com',
        password: 'senha-errada',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(refreshTokenRepository.tokens).toHaveLength(0);
  });

  it('não deve realizar login com e-mail inexistente', async () => {
    await expect(
      loginTrainerUseCase.execute({
        email: 'desconhecido@test.com',
        password: 'pikachu123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(refreshTokenRepository.tokens).toHaveLength(0);
  });
});
