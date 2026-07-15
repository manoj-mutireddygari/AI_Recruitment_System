/**
 * Audit Logging Helper
 * 
 * Writes an immutable record to the '/audit_logs' collection in Firestore.
 * Automatically captures admin details, target identity, timestamp, IP, and device user-agent.
 */
const { db, FieldValue } = require("../config/firebase");
const { logger } = require("../utils/logger");

const logAdminAction = async (req, action, targetId, targetType, metadata = {}) => {
  try {
    const crypto     = require("crypto");
    const adminId    = req.uid;
    const adminEmail = req.decodedToken?.email || "unknown";
    const adminName  = req.userProfile?.displayName || req.userProfile?.name || adminEmail.split("@")[0];
    const ip         = req.ip || req.headers["x-forwarded-for"] || "127.0.0.1";
    const userAgent  = req.headers["user-agent"] || "unknown";
    const requestId  = req.id || req.headers["x-request-id"] || crypto.randomUUID();

    const logRecord = {
      adminId,
      adminEmail,
      adminName,
      action,
      targetId,
      targetType,
      metadata,
      ip,
      userAgent,
      requestId,
      createdAt: FieldValue.serverTimestamp(),
    };

    // Store in audit_logs collection
    await db.collection("audit_logs").add(logRecord);
    
    logger.info(`[Audit Log] Admin ${adminEmail} performed ${action} on ${targetType} : ${targetId}`);
  } catch (err) {
    // Non-blocking catch so audit logging errors don't crash main operation (unless caller awaits and catches)
    logger.error(`[Audit Log] Failure writing admin audit log: ${err.message}`, {
      adminId: req.uid,
      action,
      targetId,
    });
  }
};

module.exports = { logAdminAction };
