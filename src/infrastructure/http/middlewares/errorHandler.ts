import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

import { AppError } from '@domain/errors/app.error';
import { mapPrismaError } from '@infrastructure/database/prisma/prismaErrorMapper';
import { logger } from '@main/config/logger';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction,
) {
  if ('type' in error && error.type === 'entity.too.large') {
    logger.warn(
      { method: req.method, path: req.path, statusCode: 413 },
      'Corpo da requisição muito grande.',
    );

    return res.status(413).json({
      status: 'error',
      statusCode: 413,
      message: 'Corpo da requisição excede o limite de 10 KB.',
    });
  }

  if (error instanceof AppError) {
    logger.warn(
      {
        method: req.method,
        path: req.path,
        statusCode: error.statusCode,
        errorName: error.name,
      },
      error.message,
    );

    return res.status(error.statusCode).json({
      status: 'error',
      statusCode: error.statusCode,
      message: error.message,
    });
  }

  if (error instanceof ZodError) {
    logger.warn(
      {
        method: req.method,
        path: req.path,
        statusCode: 400,
        validationIssues: error.issues.length,
      },
      'Erro de validação.',
    );

    return res.status(400).json({
      status: 'error',
      statusCode: 400,
      message: 'Erro de validação.',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (error instanceof PrismaClientKnownRequestError) {
    const mappedError = mapPrismaError(error);

    logger.warn(
      {
        method: req.method,
        path: req.path,
        statusCode: mappedError.statusCode,
        prismaCode: error.code,
      },
      mappedError.message,
    );

    return res.status(mappedError.statusCode).json({
      status: 'error',
      statusCode: mappedError.statusCode,
      message: mappedError.message,
    });
  }

  logger.error(
    {
      err: error,
      method: req.method,
      path: req.path,
      statusCode: 500,
    },
    'Erro interno não tratado.',
  );

  return res.status(500).json({
    status: 'error',
    statusCode: 500,
    message: 'Erro interno no servidor.',
  });
}
