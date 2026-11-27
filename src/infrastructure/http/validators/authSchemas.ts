import { z } from 'zod';

export const registerTrainerSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    email: z.string().email(),
    city: z.string().min(1),
    password: z.string().min(8),
  }),
});

export const loginTrainerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
});
