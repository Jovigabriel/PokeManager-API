import { app } from '@main/app';
import { env } from '@main/config/env';
import { prisma } from '@infrastructure/database/prisma/prisma';

const server = app.listen(env.PORT, () => {
  console.log(`[server]: Servidor rodando em http://localhost:${env.PORT}`);

  console.log(
    `[docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`,
  );

  console.log(
    `[docs]: Swagger também disponível em http://localhost:${env.PORT}/swagger`,
  );
});

let isShuttingDown = false;

function gracefulShutdown(signal: string): void {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`[server]: Sinal ${signal} recebido. Encerrando aplicação...`);

  const timeout = setTimeout(() => {
    console.error('[server]: Tempo limite de encerramento atingido.');

    server.closeAllConnections();
    process.exit(1);
  }, 10000);

  timeout.unref();

  server.close(async (error) => {
    let exitCode = error ? 1 : 0;

    if (error) {
      console.error('[server]: Erro ao encerrar o servidor HTTP:', error);
    } else {
      console.log('[server]: Servidor HTTP encerrado com sucesso.');
    }

    try {
      await prisma.$disconnect();

      console.log('[database]: Conexões do Prisma encerradas.');
    } catch (disconnectError) {
      exitCode = 1;

      console.error(
        '[database]: Erro ao desconectar o Prisma:',
        disconnectError,
      );
    } finally {
      clearTimeout(timeout);
      process.exitCode = exitCode;
    }
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
