/**
 * verifyToken Middleware
 * 
 * Validates the Firebase ID Token from the Authorization header.
 * Every protected route MUST pass through this middleware first.
 * 
 * On success: attaches req.uid and req.decodedToken
 * On failure: returns 401 — no internal details exposed to client
 */
const { auth } = require("../config/firebase");
const { AuthenticationError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Must be: "Bearer <token>"
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next(new AuthenticationError("Authentication token is required"));
    }

    const idToken = authHeader.split("Bearer ")[1].trim();

    if (!idToken) {
      return next(new AuthenticationError("Authentication token is missing"));
    }

    // Verify the token with Firebase Admin SDK — this validates:
    //   • token signature (Firebase signed)
    //   • token expiry
    //   • token issuer matches our project
    const decodedToken = await auth.verifyIdToken(idToken, true); // true = check revocation

    req.uid          = decodedToken.uid;
    req.decodedToken = decodedToken;

    next();
  } catch (err) {
    // Log internally — but never expose Firebase error details to client
    logger.warn(`[verifyToken] Token verification failed: ${err.code || err.message}`, {
      ip: req.ip,
      path: req.path,
    });

    if (err.code === "auth/id-token-expired") {
      return next(new AuthenticationError("Session expired. Please sign in again."));
    }
    if (err.code === "auth/id-token-revoked") {
      return next(new AuthenticationError("Session was revoked. Please sign in again."));
    }

    return next(new AuthenticationError("Invalid authentication token"));
  }
};

module.exports = { verifyToken };
