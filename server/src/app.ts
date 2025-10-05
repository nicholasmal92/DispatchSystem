import express from 'express';
import cors from 'cors';
import path from 'path';
import { jobsRouter } from './routes/jobs';
import { authRouter } from './routes/auth';
import { errorHandler } from './middleware/errorHandler';
import { driversRouter } from './routes/drivers';
import { driverAuthRouter } from './routes/driverAuth';
import { trucksRouter } from './routes/trucks';
import { basicAuth } from './middleware/basicAuth';

export const createApp = () => {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  const force = !!process.env.FORCE_BASIC_AUTH;
  const disabled = !!process.env.DISABLE_BASIC_AUTH;
  const prodLike = !process.env.NODE_ENV || process.env.NODE_ENV === 'production';
  const shouldEnforceBasic = !disabled && (force || prodLike);

  if (shouldEnforceBasic) {
    console.log('[auth] Basic auth ENABLED', { prodLike, force, disabled });
    app.use(basicAuth);
  } else {
    console.log('[auth] Basic auth SKIPPED in dev', { prodLike, force, disabled });
  }

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));
  app.get('/healthz', (_req, res) => res.type('text/plain').send('ok'));

  app.use('/api/auth', authRouter);
  app.use('/api/driver/auth', driverAuthRouter);
  app.use('/api/jobs', jobsRouter);
  app.use('/api/drivers', driversRouter);
  app.use('/api/trucks', trucksRouter);
  // Future routers (customers/trucks) will be mounted here

  // Serve built frontend if present (production deployment). Assumes build output copied to server/dist/public or ../dist.
  const staticDir = process.env.STATIC_DIR || path.join(process.cwd(), '..', 'dist');
  app.use(express.static(staticDir));
  // Fallback SPA route (only if index.html exists)
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(staticDir, 'index.html'), err => {
      if (err) next();
    });
  });

  app.use(errorHandler);
  return app;
};
