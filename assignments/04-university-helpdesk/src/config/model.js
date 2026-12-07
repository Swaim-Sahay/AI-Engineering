import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { ChatGoogle } from '@langchain/google';

dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function getHelpdeskConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  return { apiKey, model };
}

export function createHelpdeskModel() {
  const { apiKey, model } = getHelpdeskConfig();
  const llm = new ChatGoogle({
    apiKey,
    model,
    temperature: 0.1,
  });
  return { llm, model };
}
