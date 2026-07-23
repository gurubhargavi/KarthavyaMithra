const logger = require('../utils/logger');
const AppError = require('../utils/AppError');

/**
 * Centralized error handling middleware.
 * Must have 4 parameters (err, req, res, next) to be recognized as error handler.
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Log the error
  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} — ${message}`, {
      stack: err.stack,
      body: sanitizeBody(req.body),
    });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} — ${message}`);
  }

  // Mongoose Validation Error
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // Mongoose Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `Duplicate value for '${field}'. This ${field} already exists.`;
  }

  // Mongoose CastError (invalid ObjectId etc)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for ${err.path}: ${err.value}`;
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired';
  }

  // Operational AppError
  if (err.isOperational) {
    statusCode = err.statusCode;
    message = err.message;
  }

  const response = {
    error: message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  res.status(statusCode).json(response);
};

/**
 * Sanitize request body for logging (hide passwords, tokens).
 */
function sanitizeBody(body) {
  if (!body) return {};
  const sensitive = ['password', 'passwordHash', 'token', 'authorization', 'secret'];
  const sanitized = { ...body };
  for (const key of sensitive) {
    if (sanitized[key]) sanitized[key] = '***';
  }
  return sanitized;
}

module.exports = errorHandler;

