/**
 * Rate Limiting Middleware
 * 
 * Two tiers:
 *  1. globalLimiter  — 100 req / 15 min per IP (all routes)
 *  2. authLimiter    — 10 req / 15 min per IP (auth routes only — prevents brute force)
 */
const rateLimit = require("express-rate-limit");

// ── Global rate limiter (all API routes) ────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 2000,                // Higher limit to accommodate frequent active WebRTC heartbeat polls
  standardHeaders: true,    // Return rate limit info in RateLimit-* headers
  legacyHeaders: false,     // Disable X-RateLimit-* headers
  message: {
    success: false,
    error: {
      code: "RATE_LIMIT_EXCEEDED",
      message: "Too many requests from this IP. Please try again later.",
    },
  },
});

// ── Strict auth limiter (login / register routes) ────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "AUTH_RATE_LIMIT",
      message: "Too many authentication attempts. Please wait 15 minutes.",
    },
  },
  // Skip successful requests — only count failures
  skipSuccessfulRequests: false,
});

module.exports = { globalLimiter, authLimiter };
