import { Router } from 'express';

const swaggerRoutes = Router();

/* =========================================================
   POKEMONS
========================================================= */

swaggerRoutes.get('/api/v1/pokemons', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.summary = 'Listar Pokémons'
    #swagger.description = 'Lista os Pokémons cadastrados com paginação e filtro opcional por tipo.'

    #swagger.parameters['page'] = {
      in: 'query',
      description: 'Número da página',
      required: false,
      type: 'integer',
      example: 1
    }

    #swagger.parameters['limit'] = {
      in: 'query',
      description: 'Quantidade de Pokémons por página',
      required: false,
      type: 'integer',
      example: 10
    }

    #swagger.parameters['type'] = {
      in: 'query',
      description: 'Filtra os Pokémons pelo tipo',
      required: false,
      type: 'string',
      example: 'electric'
    }

    #swagger.responses[200] = {
      description: 'Lista de Pokémons retornada com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Parâmetros de consulta inválidos'
    }
  */
});

swaggerRoutes.get('/api/v1/pokemons/:id', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.summary = 'Buscar Pokémon por ID'

    #swagger.parameters['id'] = {
      in: 'path',
      required: true,
      description: 'ID do Pokémon',
      type: 'string'
    }

    #swagger.responses[200] = {
      description: 'Pokémon encontrado com sucesso'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }
  */
});

swaggerRoutes.post('/api/v1/pokemons', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.description = 'Somente GYM_LEADER ou ADMIN podem cadastrar Pokémons.'
      #swagger.summary = 'Cadastrar Pokémon'

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/CreatePokemonDTO"
          },
          example: {
            id: "550e8400-e29b-41d4-a716-446655440000",
            name: "pikachu",
            image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
            hp: 35,
            attack: 55,
            defense: 40,
            types: ["electric"],
            trainerId: null
          }
        }
      }
    }

    #swagger.responses[201] = {
      description: 'Pokémon criado com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Dados inválidos'
    }
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

swaggerRoutes.put('/api/v1/pokemons/:id', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.description = 'Somente GYM_LEADER ou ADMIN podem modificar Pokémons.'
      #swagger.summary = 'Atualizar Pokémon'

    #swagger.parameters['id'] = {
      in: 'path',
      required: true,
      description: 'ID do Pokémon',
      type: 'string'
    }

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/UpdatePokemonDTO"
          },
          example: {
            name: "pikachu",
            image: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png",
            hp: 40,
            attack: 60,
            defense: 45,
            types: ["electric"],
            trainerId: null
          }
        }
      }
    }

    #swagger.responses[200] = {
      description: 'Pokémon atualizado com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Dados inválidos'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

swaggerRoutes.patch('/api/v1/pokemons/:id/level', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.summary = 'Atualizar nível do Pokémon'
    #swagger.description = 'Somente GYM_LEADER ou ADMIN podem modificar o nível.'

    #swagger.parameters['id'] = {
      in: 'path',
      required: true,
      description: 'ID do Pokémon',
      type: 'string'
    }

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["level"],
            properties: {
              level: {
                type: "integer"
              }
            }
          },
          example: {
            level: 10
          }
        }
      }
    }

    #swagger.responses[200] = {
      description: 'Nível atualizado com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Nível inválido'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

swaggerRoutes.delete('/api/v1/pokemons/:id', (_req, _res) => {
  /*
    #swagger.tags = ['Pokemons']
    #swagger.description = 'Somente GYM_LEADER ou ADMIN podem modificar Pokémons.'
      #swagger.summary = 'Remover Pokémon'

    #swagger.parameters['id'] = {
      in: 'path',
      required: true,
      description: 'ID do Pokémon',
      type: 'string'
    }

    #swagger.responses[204] = {
      description: 'Pokémon removido com sucesso'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

/* =========================================================
   POKEDEX
========================================================= */

swaggerRoutes.get('/api/v1/pokedex/search', (_req, _res) => {
  /*
    #swagger.tags = ['Pokedex']
    #swagger.summary = 'Buscar Pokémon'
    #swagger.description = 'Busca um Pokémon pelo nome utilizando o gateway configurado. Pode utilizar a PokéAPI externa ou o fallback local.'

    #swagger.parameters['name'] = {
      in: 'query',
      required: true,
      description: 'Nome do Pokémon',
      type: 'string',
      example: 'pikachu'
    }

    #swagger.responses[200] = {
      description: 'Pokémon encontrado com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Nome inválido'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }

    #swagger.responses[503] = {
      description: 'PokéAPI indisponível ou timeout do serviço externo'
    }
  */
});

/* =========================================================
   AUTH
========================================================= */

swaggerRoutes.post('/api/v1/auth/register', (_req, _res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Cadastrar treinador'
    #swagger.description = 'Cria uma conta de treinador. A senha é armazenada utilizando hash seguro.'

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/RegisterTrainerDTO"
          },
          example: {
            name: "Ash Ketchum",
            email: "ash@email.com",
            city: "Pallet",
            password: "pikachu123"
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
});

swaggerRoutes.post('/api/v1/auth/login', (_req, _res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Autenticar treinador'
    #swagger.description = 'Valida e-mail e senha, retorna um Access Token JWT e armazena o Refresh Token em cookie HttpOnly.'

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/LoginDTO"
          },
          example: {
            email: "ash@email.com",
            password: "pikachu123"
          }
        }
      }
    }

    #swagger.responses[200] = {
      description: 'Login realizado com sucesso',
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/AccessTokenResponse"
          }
        }
      }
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
});

swaggerRoutes.post('/api/v1/auth/refresh-token', (_req, _res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Renovar Access Token'
    #swagger.description = 'Utiliza o Refresh Token armazenado em cookie HttpOnly. O Refresh Token utilizado é invalidado e substituído por um novo.'

    #swagger.responses[200] = {
      description: 'Access Token renovado com sucesso',
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/AccessTokenResponse"
          }
        }
      }
    }

    #swagger.responses[401] = {
      description: 'Refresh Token ausente, inválido ou expirado'
    }
  */
});

swaggerRoutes.get('/api/v1/auth/me', (_req, _res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.summary = 'Obter treinador autenticado'
    #swagger.description = 'Retorna os dados do treinador identificado pelo Access Token JWT.'

    #swagger.security = [{
      "bearerAuth": []
    }]

    #swagger.responses[200] = {
      description: 'Treinador autenticado retornado com sucesso',
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/Trainer"
          }
        }
      }
    }

    #swagger.responses[401] = {
      description: 'Token ausente, inválido, expirado ou revogado'
    }

    #swagger.responses[404] = {
      description: 'Treinador não encontrado'
    }
  */
});

swaggerRoutes.post('/api/v1/auth/logout', (_req, _res) => {
  /*
    #swagger.tags = ['Auth']
    #swagger.security = [{
  "bearerAuth": []
}]
    #swagger.summary = 'Encerrar sessão'
    #swagger.description = 'Invalida o Refresh Token, remove o cookie HttpOnly e revoga o Access Token atual quando ele é enviado no header Authorization.'

    #swagger.responses[204] = {
      description: 'Logout realizado com sucesso'
    }
  */
});

/* =========================================================
   ME / TIME AUTENTICADO
========================================================= */

swaggerRoutes.get('/api/v1/me/team', (_req, _res) => {
  /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Consultar o próprio time pelo JWT'
    #swagger.description = 'Lista os Pokémon do treinador autenticado sem precisar informar seu ID.'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.responses[200] = {
      description: 'Time do treinador autenticado',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { type: 'array', items: { $ref: '#/components/schemas/Pokemon' } }
            }
          }
        }
      }
    }
    #swagger.responses[401] = { description: 'JWT ausente ou inválido' }
    #swagger.responses[404] = { description: 'Treinador não encontrado' }
  */
});

swaggerRoutes.post('/api/v1/me/team/catch', (_req, _res) => {
  /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Capturar Pokémon'
    #swagger.description = 'Captura um Pokémon para o treinador autenticado. O trainerId é obtido diretamente do JWT.'

    #swagger.security = [{
      "bearerAuth": []
    }]

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/CapturePokemonDTO"
          },
          example: {
            pokemonName: "pikachu"
          }
        }
      }
    }

    #swagger.responses[201] = {
      description: 'Pokémon capturado com sucesso'
    }

    #swagger.responses[400] = {
      description: 'Dados inválidos'
    }

    #swagger.responses[401] = {
      description: 'Token ausente, inválido, expirado ou revogado'
    }

    #swagger.responses[404] = {
      description: 'Treinador ou Pokémon não encontrado'
    }

    #swagger.responses[409] = {
      description: 'Limite máximo de 6 Pokémons atingido'
    }

    #swagger.responses[503] = {
      description: 'PokéAPI indisponível ou timeout'
    }
  */
});

swaggerRoutes.delete('/api/v1/me/team/:captureId', (_req, _res) => {
  /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Liberar Pokémon'
    #swagger.description = 'Remove um Pokémon pertencente ao treinador autenticado. Não é permitido remover Pokémon de outro treinador.'

    #swagger.security = [{
      "bearerAuth": []
    }]

    #swagger.parameters['captureId'] = {
      in: 'path',
      required: true,
      description: 'ID da captura/Pokémon',
      type: 'string'
    }

    #swagger.responses[204] = {
      description: 'Pokémon liberado com sucesso'
    }

    #swagger.responses[401] = {
      description: 'Token ausente, inválido, expirado ou revogado'
    }

    #swagger.responses[403] = {
      description: 'Pokémon não pertence ao treinador autenticado'
    }

    #swagger.responses[404] = {
      description: 'Pokémon não encontrado'
    }
  */
});

/* =========================================================
   TRAINERS
========================================================= */

swaggerRoutes.post('/api/v1/trainers/:trainerId/captures', (_req, _res) => {
  /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Capturar Pokémon por ID de treinador'
      #swagger.description = 'Exige JWT do próprio treinador ou perfil GYM_LEADER/ADMIN.'

      #swagger.parameters['trainerId'] = {
        in: 'path',
        required: true,
        description: 'ID do treinador',
        type: 'string'
      }

      #swagger.requestBody = {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/CapturePokemonDTO"
            },
            example: {
              pokemonName: "pikachu"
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
        description: 'Limite máximo de 6 Pokémons atingido'
      }

      #swagger.responses[503] = {
        description: 'PokéAPI indisponível ou timeout'
      }
      #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

swaggerRoutes.get('/api/v1/trainers/:trainerId/team', (_req, _res) => {
  /*
      #swagger.tags = ['Trainers']
      #swagger.summary = 'Listar time do treinador'

      #swagger.parameters['trainerId'] = {
        in: 'path',
        required: true,
        description: 'ID do treinador',
        type: 'string'
      }

      #swagger.responses[200] = {
        description: 'Time retornado com sucesso'
      }

      #swagger.responses[404] = {
        description: 'Treinador não encontrado'
      }
    */
});

swaggerRoutes.patch('/api/v1/trainers/:id/role', (_req, _res) => {
  /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Alterar role do treinador'
    #swagger.description = 'Altera a role de um treinador. Apenas ADMIN pode acessar este endpoint.'

    #swagger.security = [{
      "bearerAuth": []
    }]

    #swagger.parameters['id'] = {
      in: 'path',
      required: true,
      description: 'ID do treinador que terá a role alterada',
      type: 'string'
    }

    #swagger.requestBody = {
      required: true,
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/UpdateTrainerRoleDTO"
          },
          example: {
            role: "GYM_LEADER"
          }
        }
      }
    }

    #swagger.responses[200] = {
      description: 'Role atualizada com sucesso',
      content: {
        "application/json": {
          schema: {
            $ref: "#/components/schemas/Trainer"
          }
        }
      }
    }

    #swagger.responses[400] = {
      description: 'Role inválida'
    }

    #swagger.responses[401] = {
      description: 'Token ausente, inválido ou expirado'
    }

    #swagger.responses[403] = {
      description: 'Usuário autenticado não possui a role necessária'
    }

    #swagger.responses[404] = {
      description: 'Treinador não encontrado'
    }
  */
});

swaggerRoutes.delete('/api/v1/trainers/:trainerId', (_req, _res) => {
  /*
    #swagger.tags = ['Trainers']
    #swagger.summary = 'Excluir treinador'
    #swagger.description = 'Somente ADMIN pode excluir treinadores.'

    #swagger.parameters['trainerId'] = {
      in: 'path',
      required: true,
      description: 'ID do treinador',
      type: 'string'
    }

    #swagger.responses[204] = {
      description: 'Treinador excluído com sucesso'
    }

    #swagger.responses[404] = {
      description: 'Treinador não encontrado'
    }
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.responses[401] = { description: 'Token ausente ou inválido' }
    #swagger.responses[403] = { description: 'Sem permissão' }

  */
});

export { swaggerRoutes };

/* =========================================================
   ADMIN - TRAINERS
========================================================= */

swaggerRoutes.get('/api/v1/admin/trainers', (_req, _res) => {
  /*
    #swagger.tags = ['Admin']
    #swagger.summary = 'Listar treinadores (somente ADMIN)'
    #swagger.description = 'Consulta paginada dos treinadores cadastrados. Retorna somente id, name, email, city e role. Exige JWT com perfil ADMIN.'
    #swagger.security = [{ "bearerAuth": [] }]

    #swagger.parameters['page'] = {
      in: 'query',
      description: 'Página (inteiro positivo, padrão 1)',
      required: false,
      type: 'integer',
      example: 1
    }

    #swagger.parameters['limit'] = {
      in: 'query',
      description: 'Itens por página (1 a 50, padrão 10)',
      required: false,
      type: 'integer',
      example: 10
    }

    #swagger.responses[200] = {
      description: 'Lista de treinadores e metadados de paginação',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              data: { type: 'array', items: { $ref: '#/components/schemas/Trainer' } },
              meta: {
                type: 'object',
                properties: {
                  page: { type: 'integer', example: 1 },
                  limit: { type: 'integer', example: 10 },
                  total: { type: 'integer', example: 2 }
                }
              }
            }
          }
        }
      }
    }
    #swagger.responses[400] = { description: 'Parâmetros de paginação inválidos' }
    #swagger.responses[401] = { description: 'JWT ausente ou inválido' }
    #swagger.responses[403] = { description: 'Somente ADMIN pode acessar' }
  */
});

swaggerRoutes.get('/api/v1/admin/stats', (_req, _res) => {
  /*
    #swagger.tags = ['Admin']
    #swagger.summary = 'Consultar estatísticas administrativas (somente ADMIN)'
    #swagger.description = 'Contagens de contas por perfil, Pokémon registrados e Pokémon atualmente associados a treinadores. Não representa histórico de capturas.'
    #swagger.security = [{ "bearerAuth": [] }]
    #swagger.responses[200] = {
      description: 'Estatísticas administrativas',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              totalAccounts: { type: 'integer', example: 25 },
              totalTrainers: { type: 'integer', example: 18 },
              totalGymLeaders: { type: 'integer', example: 5 },
              totalAdmins: { type: 'integer', example: 2 },
              totalPokemons: { type: 'integer', example: 72 },
              totalCapturedPokemons: { type: 'integer', example: 65 }
            }
          }
        }
      }
    }
    #swagger.responses[401] = { description: 'JWT ausente ou inválido' }
    #swagger.responses[403] = { description: 'Somente ADMIN pode acessar' }
  */
});
