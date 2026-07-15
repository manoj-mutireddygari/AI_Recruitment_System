/**
 * Elevate Server – Entry Point
 * 
 * Loads environment, starts Express on the configured port.
 * Handles unhandled promise rejections and uncaught exceptions gracefully.
 */
const dotenv = require("dotenv");
dotenv.config();

const app = require("./src/app");
const { logger } = require("./src/utils/logger");

const PORT = process.env.PORT || 3001;

const server = app.listen(PORT, () => {
  logger.info(`──────────────────────────────────────────────`);
  logger.info(`  Elevate API Server`);
  logger.info(`  Port:        ${PORT}`);
  logger.info(`  Environment: ${process.env.NODE_ENV || "development"}`);
  logger.info(`  Frontend:    ${process.env.FRONTEND_URL || "http://localhost:5173"}`);
  logger.info(`──────────────────────────────────────────────`);
});

// ── Graceful shutdown ───────────────────────────────────────────
process.on("unhandledRejection", (err) => {
  logger.error("Unhandled Promise Rejection:", err);
  server.close(() => process.exit(1));
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception:", err);
  server.close(() => process.exit(1));
});

process.on("SIGTERM", () => {
  logger.info("SIGTERM received. Shutting down gracefully…");
  server.close(() => process.exit(0));
});
