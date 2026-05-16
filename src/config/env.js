import 'dotenv/config';

if (!process.env.DATABASE_URL) {
  console.warn('[env] DATABASE_URL is not set');
}

const provider = (process.env.AI_PROVIDER ?? 'google').toLowerCase();

const defaultModel = provider === 'openai' ? 'gpt-4o-mini' : 'gemini-2.0-flash';

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT) || 3000,
  databaseUrl: process.env.DATABASE_URL,
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
  ai: {
    provider, // 'google' | 'openai'
    apiKey: process.env.AI_API_KEY ?? '',
    model: process.env.AI_MODEL ?? defaultModel,
    // Optional override; otherwise computed by provider in aiService.
    apiUrl: process.env.AI_API_URL ?? '',
    timeoutMs: Number(process.env.AI_TIMEOUT_MS) || 30000,
  },
};

export default env;
