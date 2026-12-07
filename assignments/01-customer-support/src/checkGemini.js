import { createGeminiClient } from './config/gemini.js';

/**
 * Standalone connectivity check to verify the Gemini API key and model work
 * with a harmless prompt before starting or testing the HTTP server.
 */
async function checkGeminiConnectivity() {
  const { ai, model } = createGeminiClient();
  console.log(`Gemini client initialized (model: ${model}). Sending connectivity test...`);

  const response = await ai.models.generateContent({
    model,
    contents: 'Reply with a single short sentence confirming connectivity.',
  });

  const text = response?.text?.trim();
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  console.log('Connectivity check succeeded. Sample output:', text);
}

checkGeminiConnectivity().catch((err) => {
  console.error('Connectivity check failed:', err.message);
  process.exitCode = 1;
});
