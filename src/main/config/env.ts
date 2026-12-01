import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  PORT: z.coerce.number().int().positive().default(3333),

  DATABASE_URL: z
    .string()
    .url()
    .refine((value) => /^postgres(?:ql)?:\/\//i.test(value), {
      message: 'DATABASE_URL deve utilizar PostgreSQL.',
    }),

  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve possuir pelo menos 32 caracteres.'),

  JWT_EXPIRES_IN: z.string().default('15m'),

  REFRESH_TOKEN_EXPIRES_DAYS: z.coerce.number().int().positive().default(7),

  CORS_ORIGIN: z
    .string()
    .url()
    .refine(
      (value) => {
        try {
          const url = new URL(value);
          return ['http:', 'https:'].includes(url.protocol) && url.origin === value;
        } catch {
          return false;
        }
      },
      { message: 'CORS_ORIGIN deve ser uma origem HTTP ou HTTPS, sem caminho ou barra final.' },
    )
    .default('http://localhost:3333'),

  POKE_API_BASE_URL: z
    .string()
    .url()
    .refine(
      (value) => {
        try {
          const url = new URL(value);
          return (
            ['http:', 'https:'].includes(url.protocol) &&
            !url.username &&
            !url.password &&
            !url.search &&
            !url.hash
          );
        } catch {
          return false;
        }
      },
      { message: 'POKE_API_BASE_URL deve ser uma URL HTTP ou HTTPS válida.' },
    )
    .default('https://pokeapi.co/api/v2'),

  USE_EXTERNAL_API: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Variáveis de ambiente inválidas:');

  console.error(parsedEnv.error.flatten().fieldErrors);

  process.exit(1);
}

export const env = parsedEnv.data;
