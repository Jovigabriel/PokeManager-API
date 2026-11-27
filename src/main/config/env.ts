import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),

  PORT: z.coerce.number().int().positive().default(3333),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL é obrigatória.'),

  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET deve possuir pelo menos 32 caracteres.'),

  JWT_EXPIRES_IN: z.string().default('15m'),

  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),

  CORS_ORIGIN: z.string().default('http://localhost:3333'),

  USE_EXTERNAL_API: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Variáveis de ambiente inválidas:');

  console.error(parsedEnv.error.flatten().fieldErrors);

  throw new Error('Variáveis de ambiente inválidas.');
}

export const env = parsedEnv.data;
