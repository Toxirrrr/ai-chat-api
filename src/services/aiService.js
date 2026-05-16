import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const SYSTEM_PROMPT = 'You are a helpful assistant.';

const mockReply = (userMessage, model) =>
  `(${model} mock) You said: ${userMessage}`;

const callWithTimeout = async (url, options) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.ai.timeoutMs);

  try {
    const res = await fetch(url, { ...options, signal: controller.signal });

    if (!res.ok) {
      const body = await res.text().catch(() => '');
      throw ApiError.badGateway(`AI provider error (${res.status}): ${body.slice(0, 200)}`);
    }

    return res.json();
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw ApiError.badGateway('AI provider timed out');
    throw ApiError.badGateway(`AI provider request failed: ${err.message}`);
  } finally {
    clearTimeout(timer);
  }
};

// --- Google Gemini (Generative Language API) ---
const callGoogle = async (userMessage, model) => {
  const url =
    env.ai.apiUrl ||
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${env.ai.apiKey}`;

  const data = await callWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: userMessage }] }],
    }),
  });

  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('').trim();
  if (!text) throw ApiError.badGateway('AI provider returned an invalid response');
  return text;
};

// --- OpenAI-compatible chat completions ---
const callOpenAI = async (userMessage, model) => {
  const url = env.ai.apiUrl || 'https://api.openai.com/v1/chat/completions';

  const data = await callWithTimeout(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${env.ai.apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
    }),
  });

  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw ApiError.badGateway('AI provider returned an invalid response');
  }
  return content.trim();
};

export const generateReply = async (userMessage, modelOverride) => {
  const model = modelOverride || env.ai.model;

  if (!env.ai.apiKey) return mockReply(userMessage, model);

  switch (env.ai.provider) {
    case 'openai':
      return callOpenAI(userMessage, model);
    case 'google':
      return callGoogle(userMessage, model);
    default:
      throw ApiError.internal(`Unknown AI provider: ${env.ai.provider}`);
  }
};

export default { generateReply };
