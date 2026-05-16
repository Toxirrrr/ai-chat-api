export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'ApiError';
  }

  static badRequest(msg = 'Bad request') {
    return new ApiError(400, msg);
  }

  static notFound(msg = 'Resource not found') {
    return new ApiError(404, msg);
  }

  static internal(msg = 'Internal server error') {
    return new ApiError(500, msg);
  }

  static badGateway(msg = 'Upstream service error') {
    return new ApiError(502, msg);
  }
}

export default ApiError;
