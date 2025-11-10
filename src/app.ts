import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { config } from './config/env';
import { apiRouter } from './routes';
import { errorHandler } from './middlewares/error-handler';

const app = express();

const corsOrigin = config.cors.origin === '*' ? true : config.cors.origin;

app.use(
  cors({
    origin: corsOrigin,
    credentials: true
  })
);

app.use(express.json());
app.use(cookieParser());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api', apiRouter);

app.use((_req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

app.use(errorHandler);

export { app };

