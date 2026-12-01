import cookieParser from 'cookie-parser';
import express from 'express';
import pinoHttp from 'pino-http';

import { errorHandler } from '@infrastructure/http/middlewares/errorHandler';
import {
  corsMiddleware,
  globalRateLimiter,
  helmetMiddleware,
} from '@infrastructure/http/middlewares/security';

import { adminRoutes } from '@infrastructure/http/routes/admin.routes';
import { authRoutes } from '@infrastructure/http/routes/auth.routes';
import { healthRoutes } from '@infrastructure/http/routes/health-routes';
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

// Healthcheck independente do rate limiter
app.use(healthRoutes);

// 3. Rate limiter global
app.use('/api', globalRateLimiter);

// 4. Middlewares gerais
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(cookieParser());

// 5. Rota principal
app.get('/', (_req, res) => {
  return res.status(200).json({
    message: 'PokéManager API está funcionando!',
  });
});

// 6. Swagger
setupSwagger(app);

// 7. Rotas
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1/pokedex', pokedexRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/me', meRoutes);

// 8. Middleware global de erros
app.use(errorHandler);

export { app };
