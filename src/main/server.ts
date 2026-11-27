import cookieParser from 'cookie-parser';
import express from 'express';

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

import { env } from '@main/config/env';
import { setupSwagger } from '@main/config/swagger';

const app = express();

// 1. Hardening / Segurança
app.use(helmetMiddleware);
app.use(corsMiddleware);

// 2. Middlewares gerais
app.use(express.json());
app.use(cookieParser());

// 3. Rate Limiter global
app.use('/api', globalRateLimiter);

// 4. Health check
app.get('/', (_req, res) => {
  return res.status(200).json({
    message: 'PokéManager API está funcionando!',
  });
});

// 5. Swagger
setupSwagger(app);

// 6. Rotas
app.use('/api/v1/pokemons', pokemonRoutes);
app.use('/api/v1/pokedex', pokedexRoutes);
app.use('/api/v1/trainers', trainerRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/me', meRoutes);

// 7. Middleware global de erros
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`[server]: Servidor rodando em http://localhost:${env.PORT}`);

  console.log(
    `[docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`,
  );

  console.log(
    `[docs]: Swagger também disponível em http://localhost:${env.PORT}/swagger`,
  );
});
