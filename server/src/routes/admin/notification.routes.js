/**
 * System Notifications Router (Admin)
 * 
 * POST /api/admin/notifications/broadcast
 */
const express = require("express");
const router  = express.Router();

const adminService       = require("../../services/admin.service");
const { logAdminAction } = require("../../middleware/audit");
const { validate, adminNotificationSchema } = require("../../middleware/validation");

// ── POST /api/admin/notifications/broadcast ──────────────────────
// Send a system-wide announcement message targeting specific roles
router.post("/broadcast", adminNotificationSchema, validate, async (req, res, next) => {
  try {
    const result = await adminService.createSystemNotification(req.uid, req.body);

    await logAdminAction(req, "BROADCAST_ANNOUNCEMENT", result.id, "notification", {
      targetRole: req.body.targetRole,
      title:      req.body.title,
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
