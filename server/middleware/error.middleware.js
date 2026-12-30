/**
 * Central Express error handling middleware.
 *
 * Provides two exported middleware functions:
 * - notFound: handles 404 for unmatched routes.
 * - errorHandler: central JSON error response for every thrown or rejected
 *   handler. Maps known error types (CastError, ValidationError,
 *   TokenExpiredError, MongoServerError, etc.) to appropriate HTTP status
 *   codes and redacts unexpected 5xx errors so internal details never reach
 *   clients.
 */
export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
}

function isJsonParseError(error) {
  return error.type === "entity.parse.failed" || error instanceof SyntaxError;
}

// Central JSON error response for every thrown or rejected handler.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status =
    res.statusCode >= 400
      ? res.statusCode
      : error.status || error.statusCode || 500;
  let message = error.message || "Server error";
  // ApiError messages are deliberate, caller-safe responses (for example an
  // email/SMTP configuration problem). Unexpected 5xx errors are still
  // redacted below so internal details never reach clients.
  const isSafeApiError = error.name === "ApiError";

  switch (error.name) {
    case "CastError":
      status = 400;
      message = `Invalid value for ${error.path}`;
      break;
    case "ValidationError":
      status = 400;
      message =
        Object.values(error.errors || {})
          .map((entry) => entry.message)
          .join(", ") || "Validation failed";
      break;
    case "TokenExpiredError":
    case "JsonWebTokenError":
      status = 401;
      message = "Your session has expired. Please sign in again.";
      break;
    case "MongoServerError":
      if (error.code === 11000) {
        status = 409;
        const field =
          Object.keys(error.keyValue || error.keyPattern || {})[0] || "value";
        message = `A record with that ${field} already exists`;
      } else if (error.code === 13) {
        status = 503;
        message = "The application database user lacks permission for this operation. Check its access to the configured primary database.";
      }
      break;
    case "MongoServerSelectionError":
    case "MongooseServerSelectionError":
    case "MongoNetworkError":
      status = 503;
      message = "The application database is temporarily unreachable. Check the database connection and network access.";
      break;
    default:
      break;
  }

  if (error.code === 11000) {
    status = 409;
    const field =
      Object.keys(error.keyValue || error.keyPattern || {})[0] || "value";
    message = `A record with that ${field} already exists`;
  }

  if (isJsonParseError(error)) {
    status = 400;
    message = "Request body must be valid JSON";
  }

  if (error.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large";
  }

  if (error.name === "MulterError") {
    status = 400;
    message = error.message;
  }

  if (status >= 500) {
    if (!isSafeApiError) {
      console.error(
        `[${req.id || "-"}] ${req.method} ${req.originalUrl} failed:`,
        error,
      );
      // Never leak unexpected internal failure details to clients.
      message = "Something went wrong. Please try again.";
    }
  }

  res.status(status).json({
    success: false,
    message,
    ...(process.env.NODE_ENV !== "production"
      ? { stack: error.stack }
      : {}),
  });
}
