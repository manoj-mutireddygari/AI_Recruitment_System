/**
 * requireActiveStatus Middleware
 * 
 * Blocks access for users whose account status is not "active".
 * Returns specific error codes so the frontend can show the correct UI:
 *   - ACCOUNT_PENDING   → "Waiting for admin approval" screen
 *   - ACCOUNT_SUSPENDED → "Account suspended" screen
 * 
 * Prerequisite: requireRole must run first (provides req.userProfile)
 */
const { AccountPendingError, AccountSuspendedError, AccountRejectedError, ForbiddenError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const requireActiveStatus = (req, res, next) => {
  if (!req.userProfile) {
    return next(new ForbiddenError("User profile not loaded"));
  }

  const { status } = req.userProfile;

  switch (status) {
    case "active":
      return next(); // All good — proceed

    case "pending":
      logger.info(`[statusCheck] Pending account blocked: ${req.uid}`);
      return next(new AccountPendingError());

    case "suspended":
      logger.warn(`[statusCheck] Suspended account blocked: ${req.uid}`);
      return next(new AccountSuspendedError());

    case "rejected":
      logger.warn(`[statusCheck] Rejected account blocked: ${req.uid}`);
      return next(new AccountRejectedError());

    default:
      logger.warn(`[statusCheck] Unknown status "${status}" for uid: ${req.uid}`);
      return next(new ForbiddenError("Your account status does not permit access"));
  }
};

module.exports = { requireActiveStatus };
