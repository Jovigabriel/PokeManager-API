
import { prisma } from '@infrastructure/database/prisma/prisma';

function ensureTestDatabase(): void {
  const databaseUrl = process.env.DATABASE_URL;

  if (process.env.NODE_ENV !== 'test') {
    throw new Error(
      'Operação bloqueada: NODE_ENV precisa ser test.',
    );
  }

  if (!databaseUrl) {
    throw new Error(
      'Operação bloqueada: DATABASE_URL não definida.',
    );
  }

  const url = new URL(databaseUrl);
  const databaseName = decodeURIComponent(
    url.pathname.replace(/^\//, ''),
  );

  if (databaseName !== 'pokemanager_test') {
    throw new Error(
      `Operação bloqueada: banco "${databaseName}" não é o banco de testes.`,
    );
  }

  if (
    url.hostname !== 'localhost' &&
    url.hostname !== '127.0.0.1'
  ) {
    throw new Error(
      'Operação bloqueada: banco de testes deve ser local.',
    );
  }
}

export async function cleanTestDatabase(): Promise<void> {
  ensureTestDatabase();

  await prisma.$transaction([
    prisma.refreshToken.deleteMany(),
    prisma.pokemon.deleteMany(),
    prisma.trainer.deleteMany(),
  ]);
}

export async function disconnectTestDatabase(): Promise<void> {
  await prisma.$disconnect();
}
