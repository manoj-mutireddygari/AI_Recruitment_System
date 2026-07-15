/**
 * Job Monitoring Router (Admin)
 * 
 * GET   /api/admin/jobs
 * PATCH /api/admin/jobs/:id/status
 */
const express = require("express");
const router  = express.Router();

const adminService       = require("../../services/admin.service");
const { logAdminAction } = require("../../middleware/audit");
const { validatePagination, validateSearchQuery } = require("../../middleware/validation");

// ── GET /api/admin/jobs ──────────────────────────────────────────
// List and search jobs/recruitments across the platform
router.get("/", validatePagination, validateSearchQuery, async (req, res, next) => {
  try {
    const { search, status, limit, offset } = req.query;
    const result = await adminService.getJobList(search, status, limit, offset);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/jobs/:id/status ─────────────────────────────
// Admin override: Suspend or close recruitment drives
router.patch("/:id/status", async (req, res, next) => {
  try {
    const { id }     = req.params;
    const { status } = req.body; // active, paused, closed, suspended

    const allowedStatuses = ["active", "paused", "closed", "suspended"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid status value" },
      });
    }

    const result = await adminService.updateJobStatus(id, status);

    await logAdminAction(req, "JOB_STATUS_CHANGED", id, "job", {
      status,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
