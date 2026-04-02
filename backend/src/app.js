import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { ZodError } from 'zod';
import { config } from './config.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.frontendOrigin,
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/v1/chat', chatRoutes);

app.use((err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation error',
      details: err.issues,
    });
  }
  const message =
    err instanceof Error ? err.message : 'Unexpected server error occurred';
  return res.status(500).json({ error: message });
});

export default app;
