import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { ChatGoogle } from '@langchain/google';
import { TavilySearch } from '@langchain/tavily';

dotenv.config();
dotenv.config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';

export function getCareerAgentConfig() {
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
  const tavilyApiKey = process.env.TAVILY_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  if (!geminiApiKey) {
    throw new Error('Missing GEMINI_API_KEY environment variable.');
  }
  if (!tavilyApiKey) {
    throw new Error('Missing TAVILY_API_KEY environment variable.');
  }

  return { geminiApiKey, tavilyApiKey, model };
}

/**
 * Initializes the reusable ChatGoogle model and TavilySearch tool once outside request handlers.
 */
export function createCareerComponents() {
  const { geminiApiKey, tavilyApiKey, model } = getCareerAgentConfig();

  const llm = new ChatGoogle({
    apiKey: geminiApiKey,
    model,
    temperature: 0.2,
  });

  const searchTool = new TavilySearch({
    tavilyApiKey,
    maxResults: 5,
    topic: 'general',
    searchDepth: 'basic',
  });

  return { llm, searchTool, model };
}
