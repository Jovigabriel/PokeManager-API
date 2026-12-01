import { Router } from 'express';

import { makeTrainerController } from '@main/factories/makeTrainerController.factory';

import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';

export const meRoutes = Router();

const trainerController = makeTrainerController();

meRoutes.get('/team', ensureAuthenticated, (req, res) => {
  return trainerController.teamMe(req, res);
});

meRoutes.post('/team/catch', ensureAuthenticated, (req, res) => {
  /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Capturar Pokémon para o treinador autenticado'
      #swagger.description = 'Captura um Pokémon utilizando o treinador identificado pelo Access Token JWT.'

      #swagger.security = [{
        "bearerAuth": []
      }]

      #swagger.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["pokemonName"],
              properties: {
                pokemonName: {
                  type: "string",
                  example: "pikachu"
                }
              }
            }
          }
        }
      }

      #swagger.responses[201] = {
        description: 'Pokémon capturado com sucesso'
      }

      #swagger.responses[401] = {
        description: 'Token ausente, inválido, expirado ou revogado'
      }

      #swagger.responses[404] = {
        description: 'Treinador ou Pokémon não encontrado'
      }

      #swagger.responses[409] = {
        description: 'Limite máximo de Pokémon atingido'
      }
    */

  return trainerController.captureMe(req, res);
});

meRoutes.delete('/team/:captureId', ensureAuthenticated, (req, res) => {
  /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Liberar Pokémon do treinador autenticado'
      #swagger.description = 'Libera um Pokémon pelo ID. Treinadores e líderes somente podem liberar Pokémon próprios; ADMIN pode liberar Pokémon de qualquer treinador.'

      #swagger.security = [{
        "bearerAuth": []
      }]

      #swagger.parameters['captureId'] = {
        in: 'path',
        description: 'ID da captura/Pokémon',
        required: true,
        type: 'string'
      }

      #swagger.responses[204] = {
        description: 'Pokémon liberado com sucesso'
      }

      #swagger.responses[401] = {
        description: 'Token ausente, inválido, expirado ou revogado'
      }

      #swagger.responses[403] = {
        description: 'O Pokémon não pertence ao usuário autenticado e ele não é ADMIN'
      }

      #swagger.responses[404] = {
        description: 'Pokémon não encontrado'
      }
    */

  return trainerController.releaseMe(req, res);
});
