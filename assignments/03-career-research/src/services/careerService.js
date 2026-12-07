import { createAgent } from 'langchain';
import { buildCareerPrompt, CAREER_AGENT_SYSTEM_PROMPT } from '../prompts/careerPrompt.js';

export function extractFinalAgentText(result) {
  const messages = result?.messages;
  if (!Array.isArray(messages) || messages.length === 0) {
    return '';
  }

  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const msg = messages[i];
    const type = typeof msg?._getType === 'function' ? msg._getType() : msg?.role;
    if (type !== 'ai' && type !== 'assistant') {
      continue;
    }

    if (typeof msg.text === 'string' && msg.text.trim()) {
      return msg.text.trim();
    }
    if (typeof msg.content === 'string' && msg.content.trim()) {
      return msg.content.trim();
    }
    if (Array.isArray(msg.content)) {
      const joined = msg.content
        .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
        .map((b) => b.text)
        .join('\n')
        .trim();
      if (joined) return joined;
    }
  }

  return '';
}

export function logToolExecutions(messages, logger = console) {
  if (!Array.isArray(messages)) return;
  for (const msg of messages) {
    if (Array.isArray(msg?.tool_calls) && msg.tool_calls.length > 0) {
      for (const call of msg.tool_calls) {
        logger.log(`[CareerAgent ToolCall] ${call.name} args=${JSON.stringify(call.args)}`);
      }
    }
  }
}

/**
 * Creates a reusable career research analyzer using LangChain createAgent + TavilySearch.
 */
export function createCareerResearchService({ llm, searchTool, agentOverride, logger = console }) {
  const agent =
    agentOverride ||
    createAgent({
      model: llm,
      tools: [searchTool],
      systemPrompt: CAREER_AGENT_SYSTEM_PROMPT,
    });

  return async function analyzeCareer(profile) {
    const prompt = buildCareerPrompt(profile);
    const result = await agent.invoke({
      messages: [{ role: 'user', content: prompt }],
    });

    logToolExecutions(result?.messages, logger);

    const responseText = extractFinalAgentText(result);
    if (!responseText) {
      throw new Error('Career agent returned an empty response.');
    }

    return responseText;
  };
}
