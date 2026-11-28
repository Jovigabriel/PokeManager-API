import { Router } from 'express';

import { makeTrainerController } from '@main/factories/makeTrainerController.factory';

import { ensureAuthenticated } from '../middlewares/ensureAuthenticated';
import { ensureOwnerOrRole } from '../middlewares/ensureOwnerOrRole';
import { ensureRole } from '../middlewares/ensureRole';
import { validateRequest } from '../middlewares/validateRequest';
import {
  capturePokemonSchema,
  trainerIdParamSchema,
  updateTrainerRoleSchema,
} from '../validators/trainerSchemas';

export const trainerRoutes = Router();

const trainerController = makeTrainerController();

trainerRoutes.post(
  '/:trainerId/captures',
  ensureAuthenticated,
  validateRequest(capturePokemonSchema),
  ensureOwnerOrRole,
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Capturar Pokémon para um treinador'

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

      #swagger.responses[404] = {
        description: 'Treinador ou Pokémon não encontrado'
      }

      #swagger.responses[409] = {
        description: 'Limite máximo de Pokémon atingido'
      }
    */

    return trainerController.capture(req, res);
  },
);

trainerRoutes.get('/:trainerId/team', (req, res) => {
  /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Listar time de um treinador'

      #swagger.responses[200] = {
        description: 'Time retornado com sucesso'
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado'
      }
    */

  return trainerController.team(req, res);
});

trainerRoutes.patch(
  '/:id/role',
  ensureAuthenticated,
  ensureRole('GYM_LEADER', 'ADMIN'),
  validateRequest(updateTrainerRoleSchema),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Alterar role de treinador'
      #swagger.description = 'Altera a role de um treinador. Apenas GYM_LEADER ou ADMIN podem acessar este endpoint.'

      #swagger.security = [{
        "bearerAuth": []
      }]

      #swagger.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["role"],
              properties: {
                role: {
                  type: "string",
                  enum: ["TRAINER", "GYM_LEADER", "ADMIN"],
                  example: "GYM_LEADER"
                }
              }
            }
          }
        }
      }

      #swagger.responses[200] = {
        description: 'Role atualizada com sucesso'
      }

      #swagger.responses[400] = {
        description: 'Role inválida'
      }

      #swagger.responses[401] = {
        description: 'Não autenticado'
      }

      #swagger.responses[403] = {
        description: 'Usuário sem permissão'
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado'
      }
    */

    return trainerController.updateRole(req, res);
  },
);

trainerRoutes.delete(
  '/:trainerId',
  ensureAuthenticated,
  ensureRole('ADMIN'),
  validateRequest(trainerIdParamSchema),
  (req, res) => {
    /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Excluir treinador'

      #swagger.responses[204] = {
        description: 'Treinador excluído com sucesso'
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado'
      }
    */

    return trainerController.delete(req, res);
  },
);
