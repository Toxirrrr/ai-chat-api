# AI Chat — Backend

Production-ready Express + Prisma backend for the AI chat app.

## Stack

- Node.js + Express 5
- PostgreSQL via Prisma ORM
- Layered architecture: `routes → controllers → services → repositories`

## Folder structure

```
src/
├── config/         # env + prisma client
├── routes/         # endpoint definitions
├── controllers/    # request/response handlers
├── services/       # business logic + AI integration
├── repositories/   # Prisma queries only
├── middlewares/    # error handler, 404
├── utils/          # ApiError, asyncHandler, response, validators
├── app.js          # express app
└── server.js       # bootstrap + graceful shutdown
```

## Environment variables

Create a `.env` file in `server/`:

```
DATABASE_URL="postgresql://user:pass@localhost:5432/aichat"
PORT=3000
NODE_ENV=development
CORS_ORIGIN=*

# AI provider (OpenAI-compatible). If AI_API_KEY is empty, a mock echo reply is returned.
AI_API_URL=https://api.openai.com/v1/chat/completions
AI_API_KEY=
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_MS=30000
```

## Setup

```bash
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
npm run dev
```

## API

Base URL: `/api/v1`

| Method | Path             | Description              |
| ------ | ---------------- | ------------------------ |
| GET    | `/health`        | Service health           |
| GET    | `/health/db`    | Database health          |
| POST   | `/chat`          | Send message to AI       |
| GET    | `/chat`          | List messages (paginated)|
| GET    | `/chat/search`  | Full-text search (`?q=`) |
| GET    | `/chat/stats`   | Aggregate stats          |
| GET    | `/chat/:id`     | Get one message          |
| DELETE | `/chat/:id`     | Delete one message       |

### Response format

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "message": "Error message" }
```

### Example

```bash
curl -X POST http://localhost:3000/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"userMessage":"Hello"}'
```
