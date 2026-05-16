import prisma from '../config/prisma.js';

export const getHealth = async () => ({
  status: 'ok',
  uptime: process.uptime(),
  timestamp: new Date().toISOString(),
});

export const getDbHealth = async () => {
  const start = Date.now();
  await prisma.$queryRaw`SELECT 1`;
  return {
    status: 'ok',
    db: 'postgresql',
    latencyMs: Date.now() - start,
  };
};
