import { app } from '@main/app';
import { env } from '@main/config/env';
import { logger } from '@main/config/logger';
import { prisma } from '@infrastructure/database/prisma/prisma';

const server = app.listen(env.PORT, () => {
  logger.info(`[server]: Servidor rodando em http://localhost:${env.PORT}`);

  logger.info(`[docs]: Swagger rodando em http://localhost:${env.PORT}/api/docs`);

  logger.info(`[docs]: Swagger também disponível em http://localhost:${env.PORT}/swagger`);
});

let isShuttingDown = false;

function gracefulShutdown(signal: string): void {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  logger.info(`[server]: Sinal ${signal} recebido. Encerrando aplicação...`);

  const timeout = setTimeout(() => {
    logger.error('[server]: Tempo limite de encerramento atingido.');

    server.closeAllConnections();
    process.exit(1);
  }, 10000);

  timeout.unref();

  server.close(async (error) => {
    let exitCode = error ? 1 : 0;

    if (error) {
      logger.error({ err: error }, '[server]: Erro ao encerrar o servidor HTTP.');
    } else {
      logger.info('[server]: Servidor HTTP encerrado com sucesso.');
    }

    try {
      await prisma.$disconnect();

      logger.info('[database]: Conexões do Prisma encerradas.');
    } catch (disconnectError) {
      exitCode = 1;

      logger.error({ err: disconnectError }, '[database]: Erro ao desconectar o Prisma.');
    } finally {
      clearTimeout(timeout);
      process.exitCode = exitCode;
    }
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
