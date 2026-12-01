import pino from 'pino';

const isProduction = process.env.NODE_ENV === 'production';

export const logger = pino({
  level: isProduction ? 'info' : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'res.headers["set-cookie"]',
      'body.password',
      'body.token',
      'body.refreshToken',
      'body.accessToken',
      'body.passwordHash',
      'req.body.password',
      'req.body.token',
      'req.body.refreshToken',
      'req.body.accessToken',
      'req.body.passwordHash',
    ],
    censor: '[REDACTED]',
  },

  ...(!isProduction && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  }),
});
