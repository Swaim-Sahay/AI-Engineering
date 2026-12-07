import express from 'express';
import { fileURLToPath } from 'node:url';
import { validateShoppingRequest } from './validators/shoppingValidator.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp({ answerShoppingPrompt }) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.post('/shopping/chat', async (req, res) => {
    const validation = validateShoppingRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const responseText = await answerShoppingPrompt(validation.data);
      if (typeof responseText !== 'string' || responseText.trim().length === 0) {
        return res.status(502).json({
          error: 'Unable to process shopping request at this time. Please try again later.',
        });
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error('Shopping advisor failed:', error?.message || error);
      return res.status(502).json({
        error: 'Unable to process shopping request at this time. Please try again later.',
      });
    }
  });

  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    return next(err);
  });

  return app;
}
