import { ApiError } from '../utils/ApiError.js';
import { failure } from '../utils/response.js';

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ApiError) {
    return failure(res, err.message, err.statusCode);
  }

  // Prisma errors all start with "P" (e.g. P2025 = record not found).
  if (err?.code && typeof err.code === 'string' && err.code.startsWith('P')) {
    if (err.code === 'P2025') return failure(res, 'Resource not found', 404);
    return failure(res, 'Database error', 500);
  }

  console.error('[error]', err);
  return failure(res, err.message || 'Internal server error', 500);
};

export default errorHandler;
