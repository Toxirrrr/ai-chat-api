import { failure } from '../utils/response.js';

export const notFound = (req, res) =>
  failure(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);

export default notFound;
