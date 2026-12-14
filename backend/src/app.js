import express from 'express';
import cors from 'cors';
import {resolveAppConfig} from './config/appConfig.js';
import healthRoutes from './routes/healthRoutes.js';
import flowerRoutes from './routes/flowerRoutes.js';
import letterRoutes from './routes/letterRoutes.js';
import bouquetRoutes from './routes/bouquetRoutes.js';
import {notFoundHandler} from './middleware/notFoundHandler.js';
import {errorHandler} from './middleware/errorHandler.js';

export function createApp({origins} = {}) {
  const app = express();
  const {allowedOrigins} = resolveAppConfig(origins);
  app.disable('x-powered-by');
  app.use(cors({
    origin(origin, done) {
      done(null, !origin || allowedOrigins.has(origin));
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  }));
  app.use(healthRoutes);
  app.use(flowerRoutes);
  app.use(letterRoutes);
  app.use(bouquetRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
