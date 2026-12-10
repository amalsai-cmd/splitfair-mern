import express from 'express';
import cors from 'cors';
import groupRoutes from './routes/groupRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp(clientOrigin = 'http://localhost:5173') {
  const app = express();

  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/groups', groupRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
