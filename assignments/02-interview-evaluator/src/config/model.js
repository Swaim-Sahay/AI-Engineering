import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { ChatGoogle } from '@langchain/google';

// Load local .env if present, then fall back to repository root .env without overwriting existing env vars.
dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function getModelConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  return { apiKey, model };
}

/**
 * Creates one reusable ChatGoogle model instance outside request handlers.
 */
export function createInterviewModel() {
  const { apiKey, model } = getModelConfig();
  const llm = new ChatGoogle({
    apiKey,
    model,
    temperature: 0.2,
  });

  return { llm, model };
}
