import { z } from 'zod';

const pokemonTypes = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const;

export const listPokemonsSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),

    limit: z.coerce.number().int().positive().max(50).default(10),

    type: z
      .string()
      .transform((value) => value.toLowerCase())
      .pipe(z.enum(pokemonTypes))
      .optional(),
  }),
});

export const updatePokemonLevelSchema = z.object({
  params: z.object({
    id: z.string().min(1),
  }),

  body: z.object({
    level: z.coerce.number().int().positive(),
  }),
});

// Validação também para os endpoints legados de cadastro/edição.
const pokemonBody = z.object({
  name: z.string().trim().min(1),
  image: z.string(),
  hp: z.number().int().positive(),
  attack: z.number().int().positive(),
  defense: z.number().int().positive(),
  types: z.array(z.string().trim().min(1)).min(1),
  trainerId: z.string().uuid().nullable(),
});

export const createPokemonSchema = z.object({
  body: pokemonBody.extend({ id: z.string().min(1) }),
});

export const updatePokemonSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
  body: pokemonBody,
});

export const pokemonIdParamSchema = z.object({
  params: z.object({ id: z.string().min(1) }),
});
