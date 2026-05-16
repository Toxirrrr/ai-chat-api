import prisma from '../config/prisma.js';

const orderNewest = { createdAt: 'desc' };

export const create = ({ userMessage, aiResponse }) =>
  prisma.message.create({ data: { userMessage, aiResponse } });

export const findById = (id) =>
  prisma.message.findUnique({ where: { id } });

export const findMany = async ({ skip = 0, take = 20, isFavorite } = {}) => {
  const where = typeof isFavorite === 'boolean' ? { isFavorite } : {};

  const [items, total] = await Promise.all([
    prisma.message.findMany({ where, skip, take, orderBy: orderNewest }),
    prisma.message.count({ where }),
  ]);

  return { items, total };
};

export const search = async ({ q, skip = 0, take = 20 }) => {
  const where = {
    OR: [
      { userMessage: { contains: q, mode: 'insensitive' } },
      { aiResponse: { contains: q, mode: 'insensitive' } },
    ],
  };

  const [items, total] = await Promise.all([
    prisma.message.findMany({ where, skip, take, orderBy: orderNewest }),
    prisma.message.count({ where }),
  ]);

  return { items, total };
};

export const deleteById = (id) =>
  prisma.message.delete({ where: { id } });

export const updateFavorite = (id, isFavorite) =>
  prisma.message.update({ where: { id }, data: { isFavorite } });

export const stats = async () => {
  const [total, favorites, last] = await Promise.all([
    prisma.message.count(),
    prisma.message.count({ where: { isFavorite: true } }),
    prisma.message.findFirst({ orderBy: orderNewest, select: { createdAt: true } }),
  ]);

  return {
    total,
    favorites,
    nonFavorites: total - favorites,
    lastMessageAt: last?.createdAt ?? null,
  };
};

export default {
  create,
  findById,
  findMany,
  search,
  deleteById,
  updateFavorite,
  stats,
};
