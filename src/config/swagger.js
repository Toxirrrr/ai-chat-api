import { env } from './env.js';

// ---------- Reusable schemas ----------
const schemas = {
  Message: {
    type: 'object',
    properties: {
      id: {
        type: 'string',
        format: 'uuid',
        example: '8d6f3e2a-1b4c-4f7d-9e2a-7c0a1b2d3e4f',
      },
      userMessage: {
        type: 'string',
        example: 'Привет!',
      },
      aiResponse: {
        type: 'string',
        example: 'Здравствуй! Чем могу помочь?',
      },
      isFavorite: {
        type: 'boolean',
        example: false,
      },
      createdAt: {
        type: 'string',
        format: 'date-time',
        example: '2026-05-16T10:25:00.000Z',
      },
    },
    required: ['id', 'userMessage', 'aiResponse', 'isFavorite', 'createdAt'],
  },

  Pagination: {
    type: 'object',
    properties: {
      page: { type: 'integer', example: 1 },
      limit: { type: 'integer', example: 20 },
      total: { type: 'integer', example: 42 },
      totalPages: { type: 'integer', example: 3 },
    },
    required: ['page', 'limit', 'total', 'totalPages'],
  },

  PaginatedMessages: {
    type: 'object',
    properties: {
      items: {
        type: 'array',
        items: { $ref: '#/components/schemas/Message' },
      },
      pagination: { $ref: '#/components/schemas/Pagination' },
    },
    required: ['items', 'pagination'],
  },

  ChatStats: {
    type: 'object',
    properties: {
      total: { type: 'integer', example: 42 },
      favorites: { type: 'integer', example: 5 },
      nonFavorites: { type: 'integer', example: 37 },
      lastMessageAt: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        example: '2026-05-16T10:25:00.000Z',
      },
    },
    required: ['total', 'favorites', 'nonFavorites'],
  },

  HealthInfo: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'ok' },
      uptime: { type: 'number', example: 13.07 },
      timestamp: { type: 'string', format: 'date-time' },
    },
    required: ['status', 'uptime', 'timestamp'],
  },

  DbHealthInfo: {
    type: 'object',
    properties: {
      status: { type: 'string', example: 'ok' },
      db: { type: 'string', example: 'postgresql' },
      latencyMs: { type: 'integer', example: 117 },
    },
    required: ['status', 'db', 'latencyMs'],
  },

  // ----- Request bodies -----
  ChatCreateRequest: {
    type: 'object',
    properties: {
      userMessage: {
        type: 'string',
        minLength: 1,
        maxLength: 8000,
        example: 'Hello',
      },
    },
    required: ['userMessage'],
  },

  FavoriteUpdateRequest: {
    type: 'object',
    description: 'Если поле опущено — `isFavorite` будет переключён.',
    properties: {
      isFavorite: { type: 'boolean', example: true },
    },
  },

  // ----- Generic envelopes -----
  SuccessEnvelope: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: true },
      data: { type: 'object' },
    },
    required: ['success', 'data'],
  },

  ErrorEnvelope: {
    type: 'object',
    properties: {
      success: { type: 'boolean', example: false },
      message: { type: 'string', example: 'Error message' },
    },
    required: ['success', 'message'],
  },
};

// Helper to wrap a data schema into the SuccessEnvelope shape.
const successWith = (dataSchema) => ({
  allOf: [
    { $ref: '#/components/schemas/SuccessEnvelope' },
    {
      type: 'object',
      properties: { data: dataSchema },
    },
  ],
});

// ---------- Reusable parameters ----------
const parameters = {
  PageQuery: {
    name: 'page',
    in: 'query',
    description: 'Номер страницы (>= 1)',
    required: false,
    schema: { type: 'integer', minimum: 1, default: 1 },
  },
  LimitQuery: {
    name: 'limit',
    in: 'query',
    description: 'Размер страницы (1..100)',
    required: false,
    schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
  },
  IsFavoriteQuery: {
    name: 'isFavorite',
    in: 'query',
    description: 'Фильтр по избранному',
    required: false,
    schema: { type: 'boolean' },
  },
  SearchQuery: {
    name: 'q',
    in: 'query',
    description: 'Поисковая строка (по userMessage и aiResponse)',
    required: true,
    schema: { type: 'string', minLength: 1 },
  },
  IdPath: {
    name: 'id',
    in: 'path',
    description: 'UUID сообщения',
    required: true,
    schema: { type: 'string', format: 'uuid' },
  },
};

// ---------- Reusable error responses ----------
const errorResponse = (description, message) => ({
  description,
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/ErrorEnvelope' },
      example: { success: false, message },
    },
  },
});

const responses = {
  BadRequest: errorResponse('Невалидные параметры запроса', 'userMessage must be a non-empty string'),
  NotFound: errorResponse('Ресурс не найден', 'Message not found'),
  InternalServerError: errorResponse('Внутренняя ошибка сервера', 'Internal server error'),
  BadGateway: errorResponse('Ошибка апстрима (AI-провайдер)', 'AI provider timed out'),
};

// ---------- Paths ----------
const paths = {
  '/health': {
    get: {
      tags: ['Health'],
      summary: 'Проверка работоспособности сервера',
      responses: {
        200: {
          description: 'Сервер работает',
          content: {
            'application/json': {
              schema: successWith({ $ref: '#/components/schemas/HealthInfo' }),
              example: {
                success: true,
                data: { status: 'ok', uptime: 13.07, timestamp: '2026-05-16T10:25:00.000Z' },
              },
            },
          },
        },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/health/db': {
    get: {
      tags: ['Health'],
      summary: 'Проверка соединения с БД',
      responses: {
        200: {
          description: 'БД доступна',
          content: {
            'application/json': {
              schema: successWith({ $ref: '#/components/schemas/DbHealthInfo' }),
              example: {
                success: true,
                data: { status: 'ok', db: 'postgresql', latencyMs: 117 },
              },
            },
          },
        },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/chat': {
    post: {
      tags: ['Chat'],
      summary: 'Создать сообщение и получить ответ AI',
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/ChatCreateRequest' },
            example: { userMessage: 'Hello' },
          },
        },
      },
      responses: {
        201: {
          description: 'Сообщение создано',
          content: {
            'application/json': {
              schema: successWith({
                type: 'object',
                properties: { message: { $ref: '#/components/schemas/Message' } },
                required: ['message'],
              }),
              example: {
                success: true,
                data: {
                  message: {
                    id: '8d6f3e2a-1b4c-4f7d-9e2a-7c0a1b2d3e4f',
                    userMessage: 'Hello',
                    aiResponse: 'Hi! How can I help you?',
                    isFavorite: false,
                    createdAt: '2026-05-16T10:25:00.000Z',
                  },
                },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/BadRequest' },
        500: { $ref: '#/components/responses/InternalServerError' },
        502: { $ref: '#/components/responses/BadGateway' },
      },
    },
    get: {
      tags: ['Chat'],
      summary: 'Список сообщений (пагинация + фильтр)',
      parameters: [
        { $ref: '#/components/parameters/PageQuery' },
        { $ref: '#/components/parameters/LimitQuery' },
        { $ref: '#/components/parameters/IsFavoriteQuery' },
      ],
      responses: {
        200: {
          description: 'Список сообщений',
          content: {
            'application/json': {
              schema: successWith({ $ref: '#/components/schemas/PaginatedMessages' }),
            },
          },
        },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/chat/search': {
    get: {
      tags: ['Chat'],
      summary: 'Поиск по сообщениям',
      parameters: [
        { $ref: '#/components/parameters/SearchQuery' },
        { $ref: '#/components/parameters/PageQuery' },
        { $ref: '#/components/parameters/LimitQuery' },
      ],
      responses: {
        200: {
          description: 'Результаты поиска',
          content: {
            'application/json': {
              schema: successWith({ $ref: '#/components/schemas/PaginatedMessages' }),
            },
          },
        },
        400: { $ref: '#/components/responses/BadRequest' },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/chat/stats': {
    get: {
      tags: ['Chat'],
      summary: 'Агрегированная статистика по чатам',
      responses: {
        200: {
          description: 'Статистика',
          content: {
            'application/json': {
              schema: successWith({ $ref: '#/components/schemas/ChatStats' }),
              example: {
                success: true,
                data: {
                  total: 42,
                  favorites: 5,
                  nonFavorites: 37,
                  lastMessageAt: '2026-05-16T10:25:00.000Z',
                },
              },
            },
          },
        },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/chat/{id}/favorite': {
    patch: {
      tags: ['Chat'],
      summary: 'Установить или переключить избранное',
      description:
        'Если в теле указан `isFavorite` — выставит это значение. Если тело пустое — переключит текущее.',
      parameters: [{ $ref: '#/components/parameters/IdPath' }],
      requestBody: {
        required: false,
        content: {
          'application/json': {
            schema: { $ref: '#/components/schemas/FavoriteUpdateRequest' },
            examples: {
              set: { summary: 'Явно поставить', value: { isFavorite: true } },
              toggle: { summary: 'Переключить', value: {} },
            },
          },
        },
      },
      responses: {
        200: {
          description: 'Обновлено',
          content: {
            'application/json': {
              schema: successWith({
                type: 'object',
                properties: { message: { $ref: '#/components/schemas/Message' } },
                required: ['message'],
              }),
            },
          },
        },
        400: { $ref: '#/components/responses/BadRequest' },
        404: { $ref: '#/components/responses/NotFound' },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },

  '/chat/{id}': {
    get: {
      tags: ['Chat'],
      summary: 'Получить сообщение по id',
      parameters: [{ $ref: '#/components/parameters/IdPath' }],
      responses: {
        200: {
          description: 'Сообщение найдено',
          content: {
            'application/json': {
              schema: successWith({
                type: 'object',
                properties: { message: { $ref: '#/components/schemas/Message' } },
                required: ['message'],
              }),
            },
          },
        },
        400: { $ref: '#/components/responses/BadRequest' },
        404: { $ref: '#/components/responses/NotFound' },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
    delete: {
      tags: ['Chat'],
      summary: 'Удалить сообщение по id',
      parameters: [{ $ref: '#/components/parameters/IdPath' }],
      responses: {
        200: {
          description: 'Удалено',
          content: {
            'application/json': {
              schema: successWith({
                type: 'object',
                properties: {
                  id: { type: 'string', format: 'uuid' },
                },
                required: ['id'],
              }),
              example: {
                success: true,
                data: { id: '8d6f3e2a-1b4c-4f7d-9e2a-7c0a1b2d3e4f' },
              },
            },
          },
        },
        400: { $ref: '#/components/responses/BadRequest' },
        404: { $ref: '#/components/responses/NotFound' },
        500: { $ref: '#/components/responses/InternalServerError' },
      },
    },
  },
};

// ---------- Final OpenAPI document ----------
export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'AI Chat API',
    version: '1.0.0',
    description: 'Production-ready backend API for AI Chat application.',
    license: { name: 'ISC' },
  },
  servers: [
    { url: 'https://api.toxirrrr.uz/api/v1', description: 'Production server' },
  ],
  tags: [
    { name: 'Health', description: 'Сервисные проверки' },
    { name: 'Chat', description: 'Работа с сообщениями и AI' },
  ],
  components: {
    schemas,
    parameters,
    responses,
  },
  paths,
};

export default openApiSpec;
