/**
 * System Audit Logs Router (Admin)
 * 
 * GET /api/admin/audit-logs
 */
const express = require("express");
const router  = express.Router();

const adminService = require("../../services/admin.service");

// ── GET /api/admin/audit-logs ────────────────────────────────────
// Retrieve paged immutable audit logs of administrative actions
router.get("/", async (req, res, next) => {
  try {
    const limit   = req.query.limit   ? Number(req.query.limit)   : 50;
    const offset  = req.query.offset  ? Number(req.query.offset)  : 0;
    const adminId = req.query.adminId ? String(req.query.adminId) : "";
    
    const logs = await adminService.getAuditLogsList(limit, offset, adminId);
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
