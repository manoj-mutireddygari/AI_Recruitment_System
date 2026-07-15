/**
 * requireRole Middleware Factory
 * 
 * Checks that the authenticated user's role (from Firestore) is in the
 * allowed roles list. This is the primary authorization gate.
 * 
 * CRITICAL: Role is ALWAYS read from Firestore — never from the client.
 * 
 * Usage: requireRole(["admin"]) or requireRole(["student", "hr"])
 * 
 * Prerequisite: verifyToken must run first (provides req.uid)
 */
const { db } = require("../config/firebase");
const { ForbiddenError, NotFoundError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const requireRole = (allowedRoles = []) => {
  return async (req, res, next) => {
    try {
      if (!req.uid) {
        return next(new ForbiddenError("Authentication context missing"));
      }

      // Fetch user profile from Firestore — single source of truth for role
      const userDoc = await db.collection("users").doc(req.uid).get();

      if (!userDoc.exists) {
        logger.warn(`[requireRole] No Firestore profile for uid: ${req.uid}`);
        return next(new NotFoundError("User profile"));
      }

      const profile = userDoc.data();
      req.userProfile = { id: userDoc.id, ...profile };

      // Check role
      if (!allowedRoles.includes(profile.role)) {
        logger.warn(`[requireRole] Role "${profile.role}" not in [${allowedRoles}] — uid: ${req.uid}`);
        return next(new ForbiddenError("You do not have permission to access this resource"));
      }

      next();
    } catch (err) {
      logger.error(`[requireRole] Firestore read failed: ${err.message}`);
      return next(new ForbiddenError("Unable to verify user permissions"));
    }
  };
};

module.exports = { requireRole };
