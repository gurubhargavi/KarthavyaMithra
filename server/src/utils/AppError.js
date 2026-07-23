/**
 * Custom error class for operational errors that can be handled gracefully.
 * Extends the built-in Error with a statusCode and optional isOperational flag.
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.status = String(statusCode).startsWith('4') ? 'fail' : 'error';
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Factory helpers for common HTTP errors.
 */
AppError.badRequest = (msg = 'Bad request') => new AppError(msg, 400);
AppError.unauthorized = (msg = 'Unauthorized') => new AppError(msg, 401);
AppError.forbidden = (msg = 'Forbidden') => new AppError(msg, 403);
AppError.notFound = (msg = 'Resource not found') => new AppError(msg, 404);
AppError.conflict = (msg = 'Resource already exists') => new AppError(msg, 409);
AppError.internal = (msg = 'Internal server error') => new AppError(msg, 500);

module.exports = AppError;

