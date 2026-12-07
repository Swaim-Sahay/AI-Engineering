import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }

  return { apiKey, model };
}

/**
 * Creates a single reusable GoogleGenAI client outside request handlers.
 */
export function createGeminiClient() {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  return { ai, model };
}
