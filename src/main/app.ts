import cookieParser from 'cookie-parser';
import express from 'express';
import pinoHttp from 'pino-http';

import { prisma } from '@infrastructure/database/prisma/prisma';
import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import {
  corsMiddleware,
  globalRateLimiter,
  helmetMiddleware,
} from '@infrastructure/http/middlewares/security';

import { authRoutes } from '@infrastructure/http/routes/auth.routes';
import { meRoutes } from '@infrastructure/http/routes/me.routes';
import { pokedexRoutes } from '@infrastructure/http/routes/pokedex.routes';
import { pokemonRoutes } from '@infrastructure/http/routes/pokemon.routes';
import { trainerRoutes } from '@infrastructure/http/routes/trainer.routes';

import { logger } from '@main/config/logger';
import { setupSwagger } from '@main/config/swagger';

const app = express();

// 1. Segurança
app.use(helmetMiddleware);
app.use(corsMiddleware);

// 2. Logs estruturados de requisições HTTP
app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === '/health' || req.url === '/',
    },
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url,
      }),
      res: (res) => ({
        statusCode: res.statusCode,
      }),
    },
  }),
);

// 3. Middlewares gerais
app.use(express.json());
app.use(cookieParser());

// 4. Rate limiter global
app.use('/api', globalRateLimiter);

// 5. Rota principal
app.get('/', (_req, res) => {
  return res.status(200).json({
    message: 'PokéManager API está funcionando!',
  });
});

// 6. Health check com verificação do PostgreSQL
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return res.status(200).json({
      status: 'ok',
      database: 'connected',
    });
  } catch (error) {
    logger.error(
      { err: error },
      'Falha na verificação de saúde do PostgreSQL.',
    );

    return res.status(503).json({
      status: 'error',
      database: 'disconnected',
    });
  }
});

// 7. Swagger
setupSwagger(app);

// 8. Rotas
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1/pokedex', pokedexRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me', meRoutes);

// 9. Middleware global de erros
app.use(errorHandler);

export { app };
