import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import rateLimit from '@fastify/rate-limit';

import { authRoutes } from './routes/auth';
import { researchRoutes } from './routes/research';
import { reportRoutes } from './routes/reports';
import { registerAuthenticate } from './lib/auth';

const server = Fastify({ logger: true });

async function start() {
  // Plugins
  await server.register(cors, {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  await server.register(jwt, {
    secret: process.env.JWT_SECRET || 'fallback_secret',
  });

  // Register auth decorator (must be after JWT plugin)
  await registerAuthenticate(server);

  await server.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  // Health check
  server.get('/health', async () => ({ status: 'ok', time: new Date().toISOString() }));

  // Routes
  await server.register(authRoutes, { prefix: '/api/auth' });
  await server.register(researchRoutes, { prefix: '/api/research' });
  await server.register(reportRoutes, { prefix: '/api/reports' });

  const port = parseInt(process.env.PORT || '3001');
  await server.listen({ port, host: '0.0.0.0' });
  console.log(`🚀 AutoResearch AI API running on http://localhost:${port}`);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
