/**
 * Winston + Morgan Logger
 * - Winston handles structured internal logging (file + console)
 * - Morgan handles HTTP request logging using Winston as transport
 * - Stack traces and sensitive data are NEVER written to client responses
 */
const winston = require("winston");
const morgan  = require("morgan");
const path    = require("path");

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

const isDev = process.env.NODE_ENV !== "production";

// ── Console format (development) ─────────────────────────────────
const devFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}]: ${stack || message}`;
});

// ── Winston logger instance ───────────────────────────────────────
const logger = winston.createLogger({
  level: isDev ? "debug" : "info",
  format: combine(
    errors({ stack: true }),  // captures stack traces on Error objects
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    isDev ? combine(colorize(), devFormat) : json()
  ),
  transports: [
    new winston.transports.Console(),
    // In production, write to files
    ...(isDev ? [] : [
      new winston.transports.File({
        filename: path.join(__dirname, "../../logs/error.log"),
        level: "error",
        maxsize: 5 * 1024 * 1024, // 5MB
        maxFiles: 5,
      }),
      new winston.transports.File({
        filename: path.join(__dirname, "../../logs/combined.log"),
        maxsize: 10 * 1024 * 1024,
        maxFiles: 5,
      }),
    ]),
  ],
});

// ── Morgan HTTP request logger (uses Winston stream) ─────────────
const morganFormat = isDev ? "dev" : "combined";

const httpLogger = morgan(morganFormat, {
  stream: {
    write: (message) => logger.http(message.trim()),
  },
  // Skip health check routes to reduce noise
  skip: (req) => req.url === "/api/health",
});

module.exports = { logger, httpLogger };
