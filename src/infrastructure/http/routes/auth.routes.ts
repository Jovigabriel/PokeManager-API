import { Router } from 'express';

import { makeAuthController } from '@main/factories/makeAuthController.factory';

import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { authRateLimiter } from '../middlewares/security';
import { validateRequest } from '../middlewares/validateRequest';
import { loginTrainerSchema, registerTrainerSchema } from '../validators/authSchemas';

export const authRoutes = Router();

const authController = makeAuthController();

authRoutes.post('/register', validateRequest(registerTrainerSchema), (req, res) => {
  /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Cadastrar treinador'
      #swagger.description = 'Cria uma nova conta de treinador com senha protegida por hash.'

      #swagger.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["name", "email", "city", "password"],
              properties: {
                name: {
                  type: "string",
                  example: "Ash Ketchum"
                },
                email: {
                  type: "string",
                  example: "ash@email.com"
                },
                city: {
                  type: "string",
                  example: "Pallet"
                },
                password: {
                  type: "string",
                  example: "pikachu123"
                }
              }
            }
          }
        }
      }

      #swagger.responses[201] = {
        description: 'Treinador cadastrado com sucesso'
      }

      #swagger.responses[400] = {
        description: 'Dados inválidos'
      }

      #swagger.responses[409] = {
        description: 'Já existe um treinador com este e-mail'
      }
    */

  return authController.register(req, res);
});

authRoutes.post('/login', authRateLimiter, validateRequest(loginTrainerSchema), (req, res) => {
  /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Autenticar treinador'
      #swagger.description = 'Valida e-mail e senha, retorna um Access Token JWT e armazena o Refresh Token em cookie HttpOnly.'

      #swagger.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email", "password"],
              properties: {
                email: {
                  type: "string",
                  example: "ash@email.com"
                },
                password: {
                  type: "string",
                  example: "pikachu123"
                }
              }
            }
          }
        }
      }

      #swagger.responses[200] = {
        description: 'Login realizado com sucesso'
      }

      #swagger.responses[400] = {
        description: 'Dados inválidos'
      }

      #swagger.responses[401] = {
        description: 'Credenciais inválidas'
      }

      #swagger.responses[429] = {
        description: 'Muitas tentativas de autenticação'
      }
    */

  return authController.login(req, res);
});

authRoutes.get('/me', ensureAuthenticated, (req, res) => {
  /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Obter treinador autenticado'
      #swagger.description = 'Retorna os dados do treinador identificado pelo Access Token JWT.'

      #swagger.security = [{
        "bearerAuth": []
      }]

      #swagger.responses[200] = {
        description: 'Treinador autenticado retornado com sucesso'
      }

      #swagger.responses[401] = {
        description: 'Token ausente, inválido, expirado ou revogado'
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado'
      }

      #swagger.responses[429] = {
        description: 'Muitas requisições. Tente novamente mais tarde.'
      }
    */

  return authController.me(req, res);
});

authRoutes.post('/refresh-token', authRateLimiter, (req, res) => {
  /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Renovar Access Token'
      #swagger.description = 'Utiliza o Refresh Token armazenado em cookie HttpOnly para gerar um novo Access Token. O Refresh Token também é rotacionado.'

      #swagger.responses[200] = {
        description: 'Access Token renovado com sucesso'
      }

      #swagger.responses[401] = {
        description: 'Refresh Token ausente, inválido ou expirado'
      }

      #swagger.responses[429] = {
        description: 'Muitas requisições. Tente novamente mais tarde.'
      }
    */

  return authController.refreshToken(req, res);
});

authRoutes.post('/logout', ensureAuthenticated, (req, res) => {
  /*
      #swagger.tags = ['Auth']
      #swagger.summary = 'Encerrar sessão'
      #swagger.description = 'Invalida o Refresh Token, remove o cookie HttpOnly e revoga o Access Token atual.'

      #swagger.security = [{
        "bearerAuth": []
      }]

      #swagger.responses[204] = {
        description: 'Logout realizado com sucesso'
      }

      #swagger.responses[401] = {
        description: 'Token ausente, inválido, expirado ou revogado'
      }

      #swagger.responses[429] = {
        description: 'Muitas requisições. Tente novamente mais tarde.'
      }
    */

  return authController.logout(req, res);
});
