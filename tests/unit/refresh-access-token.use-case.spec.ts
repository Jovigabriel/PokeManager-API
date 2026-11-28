
import {
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';

import { RefreshAccessTokenUseCase } from '@application/use-cases/auth/refreshAccessToken';
import { CreateTrainerUseCase } from '@application/use-cases/createTrainer';
import { UnauthorizedError } from '@domain/errors/unauthorized.error';

import { FakeTokenProvider } from '../mocks/fake-token-provider';
import { InMemoryRefreshTokenRepository } from '../mocks/in-memory-refresh-token-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

jest.mock('@main/config/env', () => ({
  env: {
    REFRESH_TOKEN_EXPIRES_DAYS: 7,
  },
}));

describe('RefreshAccessTokenUseCase', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let refreshTokenRepository: InMemoryRefreshTokenRepository;
  let tokenProvider: FakeTokenProvider;

  let refreshAccessTokenUseCase: RefreshAccessTokenUseCase;
  let trainerId: string;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    refreshTokenRepository =
      new InMemoryRefreshTokenRepository();

    tokenProvider = new FakeTokenProvider();

    const createTrainerUseCase = new CreateTrainerUseCase(
      trainerRepository,
    );

    const trainer = await createTrainerUseCase.execute({
      name: 'Ash Ketchum',
      email: 'ash.refresh@test.com',
      city: 'Pallet',
      passwordHash: 'hash-de-teste',
    });

    trainerId = trainer.id;

    refreshAccessTokenUseCase = new RefreshAccessTokenUseCase(
      refreshTokenRepository,
      trainerRepository,
      tokenProvider,
    );
  });

  it('deve renovar os tokens e invalidar o refresh token anterior', async () => {
    const oldRefreshToken = 'refresh-token-antigo';

    await refreshTokenRepository.create({
      token: oldRefreshToken,
      trainerId,
      expiresAt: new Date(Date.now() + 60_000),
    });

    const result = await refreshAccessTokenUseCase.execute(
      oldRefreshToken,
    );

    expect(result.accessToken).toBe(
      `fake-token-${trainerId}-TRAINER`,
    );

    expect(result.refreshToken).toEqual(expect.any(String));
    expect(result.refreshToken).not.toBe(oldRefreshToken);

    expect(
      await refreshTokenRepository.findByToken(oldRefreshToken),
    ).toBeNull();

    const newStoredToken =
      await refreshTokenRepository.findByToken(
        result.refreshToken,
      );

    expect(newStoredToken).not.toBeNull();
    expect(newStoredToken?.trainerId).toBe(trainerId);
    expect(
      newStoredToken?.expiresAt.getTime(),
    ).toBeGreaterThan(Date.now());

    expect(refreshTokenRepository.tokens).toHaveLength(1);
  });

  it('não deve renovar um refresh token inexistente', async () => {
    await expect(
      refreshAccessTokenUseCase.execute(
        'refresh-token-inexistente',
      ),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(refreshTokenRepository.tokens).toHaveLength(0);
  });

  it('não deve renovar um refresh token expirado', async () => {
    const expiredRefreshToken = 'refresh-token-expirado';

    await refreshTokenRepository.create({
      token: expiredRefreshToken,
      trainerId,
      expiresAt: new Date(Date.now() - 60_000),
    });

    await expect(
      refreshAccessTokenUseCase.execute(
        expiredRefreshToken,
      ),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(
      await refreshTokenRepository.findByToken(
        expiredRefreshToken,
      ),
    ).toBeNull();

    expect(refreshTokenRepository.tokens).toHaveLength(0);
  });

  it('não deve renovar o token de um treinador excluído', async () => {
    const oldRefreshToken = 'refresh-token-sem-treinador';

    await refreshTokenRepository.create({
      token: oldRefreshToken,
      trainerId,
      expiresAt: new Date(Date.now() + 60_000),
    });

    await trainerRepository.delete(trainerId);

    await expect(
      refreshAccessTokenUseCase.execute(oldRefreshToken),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    expect(
      await refreshTokenRepository.findByToken(oldRefreshToken),
    ).toBeNull();

    expect(refreshTokenRepository.tokens).toHaveLength(0);
  });
});
