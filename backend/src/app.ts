import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { ticketRouter } from './modules/tickets/ticket.routes';

/**
 * Builds the Express application. Exported as a factory so tests can spin up
 * an app instance without starting a network listener.
 */
export function createApp(): Express {
  const app = express();

  // Security headers + CORS locked to the configured frontend origin.
  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN }));
  app.use(express.json({ limit: '1mb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // Health probe.
  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Domain routes.
  app.use('/api/tickets', ticketRouter);

  // 404 + centralised error handling (must be registered last).
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
