import express, { Express } from 'express';
import cors from 'cors';
import authRoutes from './modules/auth.routes.js';
import eventsRoutes from './modules/events.routes.js';
import swapsRoutes from './modules/swaps.routes.js';

export function createApp(): Express {
  const app = express();

  // Middleware
  app.use(express.json());
  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    }),
  );

  // Health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventsRoutes);
  app.use('/api', swapsRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: { message: 'Route not found', code: 'NOT_FOUND' },
    });
  });

  // Error handler
  app.use(
    (
      err: Error,
      req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error('Unhandled error:', err);
      res.status(500).json({
        error: { message: 'Internal server error', code: 'INTERNAL_ERROR' },
      });
    },
  );

  return app;
}