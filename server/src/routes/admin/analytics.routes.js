/**
 * Platform Analytics Router (Admin)
 * 
 * GET /api/admin/analytics/summary
 */
const express = require("express");
const router  = express.Router();

const adminService = require("../../services/admin.service");

// ── GET /api/admin/analytics/summary ─────────────────────────────
// Retrieve aggregated system-wide metrics for the Admin Dashboard
router.get("/summary", async (req, res, next) => {
  try {
    const stats = await adminService.getSummaryStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
