import express from 'express';
import { fileURLToPath } from 'node:url';
import { validateSupportRequest } from './validators/supportValidator.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

/**
 * Builds the Express application with injected reply generator for clean testing.
 */
export function createApp({ generateSupportReply }) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.post('/support/reply', async (req, res) => {
    const validation = validateSupportRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const replyText = await generateSupportReply(validation.data);
      if (typeof replyText !== 'string' || replyText.trim().length === 0) {
        return res.status(502).json({
          error: 'Unable to generate a support reply at this time. Please try again later.',
        });
      }

      return res.status(200).json({ response: replyText.trim() });
    } catch (error) {
      console.error('Support reply generation failed:', error?.message || error);
      return res.status(502).json({
        error: 'Unable to generate a support reply at this time. Please try again later.',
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
