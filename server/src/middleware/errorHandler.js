/**
 * Centralized Error Handler
 * 
 * Catches all errors thrown or passed via next(err).
 * Maps AppError instances to proper HTTP status codes.
 * NEVER exposes internal stack traces or error details to the client.
 * Logs full error internally via Winston.
 */
const { AppError } = require("../utils/errors");
const { logger } = require("../utils/logger");

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Default values for unexpected errors
  let statusCode = err.statusCode || 500;
  let code       = err.code       || "INTERNAL_ERROR";
  let message    = err.message    || "An unexpected error occurred";

  // If it's an AppError, it's operational — safe to return its message
  const isOperational = err instanceof AppError && err.isOperational;

  // Log the full error internally
  if (statusCode >= 500 || !isOperational) {
    logger.error(`[${statusCode}] ${err.message}`, {
      stack: err.stack,
      path: req.path,
      method: req.method,
      ip: req.ip,
      uid: req.uid || "unauthenticated",
    });
    // Override message for non-operational (programmer) errors — never leak internals
    message = "An unexpected error occurred. Please try again later.";
    code    = "INTERNAL_ERROR";
  } else {
    logger.warn(`[${statusCode}] ${message}`, {
      path: req.path,
      method: req.method,
      code,
    });
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
};

module.exports = { errorHandler };
