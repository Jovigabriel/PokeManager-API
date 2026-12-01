import { z } from 'zod';

import { BootstrapAdminUseCase } from '@application/use-cases/bootstrapAdmin';
import { prisma } from '@infrastructure/database/prisma/prisma';
import { PrismaTrainerRepository } from '@infrastructure/database/prisma/repositories/PrismaTrainerRepository';
import { BcryptHashProvider } from '@infrastructure/providers/bcrypt-hash-provider';

const configSchema = z.object({
  DATABASE_URL: z.string().min(1),
  ADMIN_NAME: z.string().trim().min(1),
  ADMIN_EMAIL: z.string().trim().email(),
  ADMIN_CITY: z.string().trim().min(1),
  ADMIN_PASSWORD: z.string().min(8),
});

async function main(): Promise<void> {
  const parsed = configSchema.safeParse(process.env);

  if (!parsed.success) {
    // Nunca imprime valores de variáveis de ambiente ou a senha.
    console.error(
      'Configuração inválida. Verifique DATABASE_URL, ADMIN_NAME, ADMIN_EMAIL, ADMIN_CITY e ADMIN_PASSWORD (mínimo 8 caracteres).',
    );
    process.exitCode = 1;
    return;
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_CITY, ADMIN_PASSWORD } = parsed.data;
  const bootstrap = new BootstrapAdminUseCase(
    new PrismaTrainerRepository(),
    new BcryptHashProvider(),
  );

  await bootstrap.execute({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    city: ADMIN_CITY,
    password: ADMIN_PASSWORD,
  });

  process.stdout.write(
    'Administrador criado com sucesso. Faça login para obter um JWT atualizado.\n',
  );
}

main()
  .catch((error: unknown) => {
    // Evita imprimir objetos de erro que possam carregar dados privados da conexão.
    console.error(error instanceof Error ? error.message : 'Falha ao criar administrador.');
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
