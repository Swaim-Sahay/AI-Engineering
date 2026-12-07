import express from 'express';
import { fileURLToPath } from 'node:url';
import { validateInterviewRequest } from './validators/interviewValidator.js';

const publicDir = fileURLToPath(new URL('../public', import.meta.url));

export function createApp({ evaluateInterview }) {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  app.post('/interview/evaluate', async (req, res) => {
    const validation = validateInterviewRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const responseText = await evaluateInterview(validation.data);
      if (typeof responseText !== 'string' || responseText.trim().length === 0) {
        return res.status(502).json({
          error: 'Unable to evaluate interview answer at this time. Please try again later.',
        });
      }

      return res.status(200).json({ response: responseText.trim() });
    } catch (error) {
      console.error('Interview evaluation failed:', error?.message || error);
      return res.status(502).json({
        error: 'Unable to evaluate interview answer at this time. Please try again later.',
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
