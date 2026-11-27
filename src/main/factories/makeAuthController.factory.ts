import { GetCurrentTrainerUseCase } from '@application/use-cases/auth/getCurrentTrainer';
import { LoginTrainerUseCase } from '@application/use-cases/auth/loginTrainer';
import { LogoutTrainerUseCase } from '@application/use-cases/auth/logoutTrainer';
import { RefreshAccessTokenUseCase } from '@application/use-cases/auth/refreshAccessToken';
import { RegisterTrainerUseCase } from '@application/use-cases/auth/registerTrainer';

import { PrismaRefreshTokenRepository } from '@infrastructure/database/prisma/repositories/PrismaRefreshTokenRepository';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/repositories/PrismaTrainerRepository';
import { AuthController } from '@infrastructure/http/controllers/authController';
import { BcryptHashProvider } from '@infrastructure/providers/bcrypt-hash-provider';
import { JwtTokenProvider } from '@infrastructure/providers/jwt-token-provider';

export function makeAuthController(): AuthController {
  const trainerRepository = new PrismaTrainerRepository();
  const refreshTokenRepository = new PrismaRefreshTokenRepository();

  const hashProvider = new BcryptHashProvider();
  const tokenProvider = new JwtTokenProvider();

  const registerTrainerUseCase = new RegisterTrainerUseCase(
    trainerRepository,
    hashProvider,
  );

  const loginTrainerUseCase = new LoginTrainerUseCase(
    trainerRepository,
    hashProvider,
    tokenProvider,
    refreshTokenRepository,
  );

  const getCurrentTrainerUseCase = new GetCurrentTrainerUseCase(
    trainerRepository,
  );

  const refreshAccessTokenUseCase = new RefreshAccessTokenUseCase(
    refreshTokenRepository,
    trainerRepository,
    tokenProvider,
  );

  const logoutTrainerUseCase = new LogoutTrainerUseCase(refreshTokenRepository);

  return new AuthController(
    registerTrainerUseCase,
    loginTrainerUseCase,
    getCurrentTrainerUseCase,
    refreshAccessTokenUseCase,
    logoutTrainerUseCase,
  );
}
