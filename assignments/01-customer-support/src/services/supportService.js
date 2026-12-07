import { buildSupportPrompt } from '../prompts/supportPrompt.js';

/**
 * Creates a reusable reply generator bound to a single initialized Gemini client.
 */
export function createSupportReplyGenerator({ ai, model }) {
  return async function generateSupportReply({ customerName, complaint, tone }) {
    const { systemInstruction, contents } = buildSupportPrompt({
      customerName,
      complaint,
      tone,
    });

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    const replyText = response?.text?.trim();
    if (!replyText) {
      throw new Error('Model returned an empty response.');
    }

    return replyText;
  };
}
