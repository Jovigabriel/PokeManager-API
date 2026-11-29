import path from 'path';

import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    version: '3.0.0',
    title: 'PokéManager API',
    description:
      'API para gerenciamento de treinadores e Pokémons, com integração à PokéAPI, autenticação JWT, Refresh Token, autorização RBAC e hardening de segurança.',
  },

  servers: [
    {
      url: '/',
      description: 'Servidor atual (local ou produção)',
    },
  ],

  tags: [
    {
      name: 'Pokemons',
      description: 'Endpoints de gerenciamento de Pokémons',
    },
    {
      name: 'Trainers',
      description: 'Endpoints de gerenciamento de treinadores',
    },
    {
      name: 'Pokedex',
      description: 'Endpoints de consulta de Pokémons',
    },
    {
      name: 'Auth',
      description: 'Endpoints de autenticação e gerenciamento de sessão',
    },
  ],

  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },

    schemas: {
      Pokemon: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            example: '550e8400-e29b-41d4-a716-446655440000',
          },
          name: {
            type: 'string',
            example: 'pikachu',
          },
          image: {
            type: 'string',
            example:
              'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
          },
          hp: {
            type: 'integer',
            example: 35,
          },
          attack: {
            type: 'integer',
            example: 55,
          },
          defense: {
            type: 'integer',
            example: 40,
          },
          level: {
            type: 'integer',
            example: 1,
          },
          types: {
            type: 'array',
            items: {
              type: 'string',
            },
            example: ['electric'],
          },
          trainerId: {
            type: 'string',
            nullable: true,
            example: '550e8400-e29b-41d4-a716-446655440001',
          },
        },
      },

      CreatePokemonDTO: {
        type: 'object',
        required: ['id', 'name', 'image', 'hp', 'attack', 'defense', 'types'],
        properties: {
          id: {
            type: 'string',
            example: '550e8400-e29b-41d4-a716-446655440000',
          },
          name: {
            type: 'string',
            example: 'pikachu',
          },
          image: {
            type: 'string',
            example:
              'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
          },
          hp: {
            type: 'integer',
            example: 35,
          },
          attack: {
            type: 'integer',
            example: 55,
          },
          defense: {
            type: 'integer',
            example: 40,
          },
          types: {
            type: 'array',
            items: {
              type: 'string',
            },
            example: ['electric'],
          },
          trainerId: {
            type: 'string',
            nullable: true,
            example: null,
          },
        },
      },

      UpdatePokemonDTO: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            example: 'pikachu',
          },
          image: {
            type: 'string',
            example:
              'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png',
          },
          hp: {
            type: 'integer',
            example: 40,
          },
          attack: {
            type: 'integer',
            example: 60,
          },
          defense: {
            type: 'integer',
            example: 45,
          },
          types: {
            type: 'array',
            items: {
              type: 'string',
            },
            example: ['electric'],
          },
          trainerId: {
            type: 'string',
            nullable: true,
            example: null,
          },
        },
      },

      Trainer: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            example: '550e8400-e29b-41d4-a716-446655440001',
          },
          name: {
            type: 'string',
            example: 'Ash Ketchum',
          },
          email: {
            type: 'string',
            example: 'ash@email.com',
          },
          city: {
            type: 'string',
            example: 'Pallet',
          },
          role: {
            type: 'string',
            enum: ['TRAINER', 'GYM_LEADER', 'ADMIN'],
            example: 'TRAINER',
          },
        },
      },

      RegisterTrainerDTO: {
        type: 'object',
        required: ['name', 'email', 'city', 'password'],
        properties: {
          name: {
            type: 'string',
            example: 'Ash Ketchum',
          },
          email: {
            type: 'string',
            example: 'ash@email.com',
          },
          city: {
            type: 'string',
            example: 'Pallet',
          },
          password: {
            type: 'string',
            example: 'pikachu123',
          },
        },
      },

      LoginDTO: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: {
            type: 'string',
            example: 'ash@email.com',
          },
          password: {
            type: 'string',
            example: 'pikachu123',
          },
        },
      },

      CapturePokemonDTO: {
        type: 'object',
        required: ['pokemonName'],
        properties: {
          pokemonName: {
            type: 'string',
            example: 'pikachu',
          },
        },
      },

      UpdateTrainerRoleDTO: {
        type: 'object',
        required: ['role'],
        properties: {
          role: {
            type: 'string',
            enum: ['TRAINER', 'GYM_LEADER', 'ADMIN'],
            example: 'GYM_LEADER',
          },
        },
      },

      AccessTokenResponse: {
        type: 'object',
        properties: {
          accessToken: {
            type: 'string',
            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          },
        },
      },

      ErrorResponse: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            example: 'error',
          },
          statusCode: {
            type: 'integer',
            example: 401,
          },
          message: {
            type: 'string',
            example: 'Token inválido ou expirado.',
          },
        },
      },
    },
  },
};

const outputFile = path.resolve(__dirname, 'swagger-output.json');

const endpointsFiles = [path.resolve(__dirname, 'swagger-routes.ts')];

swaggerAutogen({ openapi: '3.0.0' })(outputFile, endpointsFiles, doc);
