/**
 * User Routes (Protected)
 * 
 * GET   /api/user/me           — Get own profile
 * PATCH /api/user/profile      — Update own profile
 * GET   /api/user/hr-pending   — Admin: list pending HR accounts
 * PATCH /api/user/:uid/status  — Admin: approve/suspend user
 */
const express = require("express");
const router  = express.Router();

const { verifyToken }        = require("../middleware/auth");
const { requireRole }        = require("../middleware/roleAuth");
const { requireActiveStatus} = require("../middleware/statusCheck");
const { validate, updateProfileSchema } = require("../middleware/validation");
const userService            = require("../services/user.service");

// ── GET /api/user/me ────────────────────────────────────────────
// Any authenticated user can get their own profile
router.get(
  "/me",
  verifyToken,
  async (req, res, next) => {
    try {
      const profile = await userService.getUserById(req.uid);
      res.json({ success: true, data: profile });
    } catch (err) {
      next(err);
    }
  }
);

// ── PATCH /api/user/profile ─────────────────────────────────────
// Any authenticated + active user can update their own profile
router.patch(
  "/profile",
  verifyToken,
  requireRole(["student", "hr", "admin"]),
  requireActiveStatus,
  updateProfileSchema,
  validate,
  async (req, res, next) => {
    try {
      const updated = await userService.updateProfile(req.uid, req.body);
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/user/hr-pending ────────────────────────────────────
// Admin only: list HR accounts awaiting approval
router.get(
  "/hr-pending",
  verifyToken,
  requireRole(["admin"]),
  requireActiveStatus,
  async (req, res, next) => {
    try {
      const pending = await userService.listUsersByRole("hr", "pending");
      res.json({ success: true, data: pending });
    } catch (err) {
      next(err);
    }
  }
);

// ── PATCH /api/user/:uid/status ─────────────────────────────────
// Admin only: approve, suspend, or reactivate a user
router.patch(
  "/:uid/status",
  verifyToken,
  requireRole(["admin"]),
  requireActiveStatus,
  async (req, res, next) => {
    try {
      const { status } = req.body;
      if (!status || !["active", "pending", "suspended"].includes(status)) {
        return res.status(400).json({
          success: false,
          error: { code: "VALIDATION_ERROR", message: "Status must be: active, pending, or suspended" },
        });
      }

      const result = await userService.updateUserStatus(req.params.uid, status);
      res.json({ success: true, data: result });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
