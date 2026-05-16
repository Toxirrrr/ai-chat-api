import * as messageRepository from '../repositories/messageRepository.js';
import * as aiService from './aiService.js';
import { ApiError } from '../utils/ApiError.js';
import { isUuid, isNonEmptyString, toInt } from '../utils/validators.js';

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const parsePagination = (query = {}) => {
  const page = Math.max(1, toInt(query.page, DEFAULT_PAGE));
  const limit = Math.min(MAX_LIMIT, Math.max(1, toInt(query.limit, DEFAULT_LIMIT)));
  return { page, limit, skip: (page - 1) * limit, take: limit };
};

const paginated = ({ items, total, page, limit }) => ({
  items,
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  },
});

export const sendMessage = async (userMessage, model) => {
  if (typeof userMessage !== 'string') {
    throw ApiError.badRequest('userMessage must be a string');
  }

  const text = userMessage.trim();

  if (text.length === 0 || text.length > 8000) {
    throw ApiError.badRequest('userMessage length must be between 1 and 8000 characters');
  }

  if (model !== undefined && typeof model !== 'string') {
    throw ApiError.badRequest('model must be a string');
  }

  const aiResponse = await aiService.generateReply(text, model);
  return messageRepository.create({ userMessage: text, aiResponse });
};

export const listMessages = async (query) => {
  const { page, limit, skip, take } = parsePagination(query);
  const isFavorite =
    query.isFavorite === undefined ? undefined : query.isFavorite === 'true';

  const { items, total } = await messageRepository.findMany({ skip, take, isFavorite });
  return paginated({ items, total, page, limit });
};

export const getMessage = async (id) => {
  if (!isUuid(id)) throw ApiError.badRequest('Invalid id format');

  const message = await messageRepository.findById(id);
  if (!message) throw ApiError.notFound('Message not found');

  return message;
};

export const setFavorite = async (id, body = {}) => {
  if (!isUuid(id)) throw ApiError.badRequest('Invalid id format');

  const existing = await messageRepository.findById(id);
  if (!existing) throw ApiError.notFound('Message not found');

  // Если в теле передан isFavorite — используем его, иначе переключаем.
  const next =
    typeof body.isFavorite === 'boolean' ? body.isFavorite : !existing.isFavorite;

  return messageRepository.updateFavorite(id, next);
};

export const deleteMessage = async (id) => {
  if (!isUuid(id)) throw ApiError.badRequest('Invalid id format');

  const existing = await messageRepository.findById(id);
  if (!existing) throw ApiError.notFound('Message not found');

  await messageRepository.deleteById(id);
  return { id };
};

export const searchMessages = async (query) => {
  const q = typeof query.q === 'string' ? query.q.trim() : '';
  if (!q) throw ApiError.badRequest('Query parameter "q" is required');

  const { page, limit, skip, take } = parsePagination(query);
  const { items, total } = await messageRepository.search({ q, skip, take });
  return paginated({ items, total, page, limit });
};

export const getStats = () => messageRepository.stats();

export default {
  sendMessage,
  listMessages,
  getMessage,
  setFavorite,
  deleteMessage,
  searchMessages,
  getStats,
};
