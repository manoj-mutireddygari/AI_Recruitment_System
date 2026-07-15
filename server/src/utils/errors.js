/**
 * Custom Application Error Classes
 * Provides typed, structured errors throughout the backend.
 * errorHandler.js maps these to correct HTTP status codes and safe client messages.
 */

class AppError extends Error {
  constructor(message, statusCode, code = null, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.code       = code;
    this.isOperational = isOperational; // false = programmer error (never expose to client)
    Error.captureStackTrace(this, this.constructor);
  }
}

// 400 – Invalid input / bad request
class ValidationError extends AppError {
  constructor(message = "Invalid request data") {
    super(message, 400, "VALIDATION_ERROR");
  }
}

// 401 – Not authenticated
class AuthenticationError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401, "UNAUTHENTICATED");
  }
}

// 403 – Authenticated but not authorized
class ForbiddenError extends AppError {
  constructor(message = "You do not have permission to perform this action") {
    super(message, 403, "FORBIDDEN");
  }
}

// 403 – Account status blocks access
class AccountPendingError extends AppError {
  constructor() {
    super("Your account is awaiting administrator approval.", 403, "ACCOUNT_PENDING");
  }
}

class AccountSuspendedError extends AppError {
  constructor() {
    super("Your account has been suspended. Please contact support.", 403, "ACCOUNT_SUSPENDED");
  }
}

class AccountRejectedError extends AppError {
  constructor() {
    super("Your registration request was rejected by administrators. Please contact support.", 403, "ACCOUNT_REJECTED");
  }
}

// 404 – Resource not found
class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, 404, "NOT_FOUND");
  }
}

// 409 – Conflict (e.g. email already in use)
class ConflictError extends AppError {
  constructor(message = "Resource already exists") {
    super(message, 409, "CONFLICT");
  }
}

// 429 – Rate limit exceeded
class RateLimitError extends AppError {
  constructor() {
    super("Too many requests. Please try again later.", 429, "RATE_LIMIT_EXCEEDED");
  }
}

// 500 – Internal server error (programmer / unexpected)
class InternalError extends AppError {
  constructor(message = "An unexpected error occurred") {
    super(message, 500, "INTERNAL_ERROR", false);
  }
}

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  ForbiddenError,
  AccountPendingError,
  AccountSuspendedError,
  AccountRejectedError,
  NotFoundError,
  ConflictError,
  RateLimitError,
  InternalError,
};
