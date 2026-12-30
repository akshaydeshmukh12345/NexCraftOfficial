/**
 * ApiError class.
 *
 * Error with an explicit HTTP status code. The central error handler
 * (error.middleware.js) reads `status` to determine the response code.
 * Provides static factory methods for common HTTP errors:
 * badRequest (400), unauthorized (401), forbidden (403), notFound (404),
 * conflict (409), tooManyRequests (429).
 */
export default class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }

  static badRequest(message = "Invalid request") {
    return new ApiError(400, message);
  }

  static unauthorized(message = "Not authorized") {
    return new ApiError(401, message);
  }

  static forbidden(message = "Not allowed") {
    return new ApiError(403, message);
  }

  static notFound(message = "Not found") {
    return new ApiError(404, message);
  }

  static conflict(message = "Conflict") {
    return new ApiError(409, message);
  }

  static tooManyRequests(message = "Too many requests") {
    return new ApiError(429, message);
  }
}
