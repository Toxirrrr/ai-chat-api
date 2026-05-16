import app from './app.js';
import { env } from './config/env.js';
import prisma from './config/prisma.js';

const start = async () => {
  try {
    await prisma.$connect();
    console.log('[db] connected');

    const server = app.listen(env.port, () => {
      console.log(`[server] listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = (signal) => {
      console.log(`[server] received ${signal}, shutting down...`);
      server.close(async () => {
        await prisma.$disconnect().catch(() => {});
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[server] failed to start:', err);
    await prisma.$disconnect().catch(() => {});
    process.exit(1);
  }
};

start();
