import { buildEvaluationMessages } from '../prompts/evaluationPrompt.js';

/**
 * Extracts plain text from a LangChain AIMessage across string or content-block shapes.
 */
export function extractMessageText(message) {
  if (!message) return '';
  if (typeof message.text === 'string' && message.text.trim()) {
    return message.text.trim();
  }
  if (typeof message.content === 'string') {
    return message.content.trim();
  }
  if (Array.isArray(message.content)) {
    return message.content
      .filter((block) => block && block.type === 'text' && typeof block.text === 'string')
      .map((block) => block.text)
      .join('\n')
      .trim();
  }
  return '';
}

/**
 * Creates a reusable interview evaluation service backed by llm.invoke().
 */
export function createInterviewEvaluator({ llm }) {
  return async function evaluateInterview(input) {
    const messages = buildEvaluationMessages(input);
    const aiMessage = await llm.invoke(messages);
    const responseText = extractMessageText(aiMessage);

    if (!responseText) {
      throw new Error('Model returned an empty evaluation.');
    }

    return responseText;
  };
}
