/**
 * Authentication Routes
 * 
 * POST /api/auth/register-student  — Create student profile in Firestore
 * POST /api/auth/register-hr       — Create HR profile (status: pending)
 * GET  /api/auth/verify-session     — Verify token + return role & status
 * 
 * Note: Firebase Authentication (account creation) happens on the CLIENT.
 * These endpoints only manage the Firestore profile layer.
 */
const express = require("express");
const router  = express.Router();

const { verifyToken }    = require("../middleware/auth");
const { authLimiter }    = require("../middleware/rateLimiter");
const { validate, registerStudentSchema, registerHRSchema } = require("../middleware/validation");
const authService        = require("../services/auth.service");
const { logger }         = require("../utils/logger");

// ── POST /api/auth/register-student ─────────────────────────────
router.post(
  "/register-student",
  authLimiter,
  verifyToken,
  registerStudentSchema,
  validate,
  async (req, res, next) => {
    try {
      const profile = await authService.createStudentProfile(req.uid, req.body);

      res.status(201).json({
        success: true,
        data: {
          uid:         profile.uid,
          email:       profile.email,
          displayName: profile.displayName,
          role:        profile.role,
          status:      profile.status,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── POST /api/auth/register-hr ──────────────────────────────────
router.post(
  "/register-hr",
  authLimiter,
  verifyToken,
  registerHRSchema,
  validate,
  async (req, res, next) => {
    try {
      const profile = await authService.createHRProfile(req.uid, req.body);

      res.status(201).json({
        success: true,
        data: {
          uid:         profile.uid,
          email:       profile.email,
          displayName: profile.displayName,
          role:        profile.role,
          status:      profile.status,
          company:     profile.company,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ── GET /api/auth/verify-session ────────────────────────────────
// Called on app load and after login to get the user's role + status
router.get(
  "/verify-session",
  verifyToken,
  async (req, res, next) => {
    try {
      const profile = await authService.getUserProfile(req.uid);

      if (!profile) {
        // User authenticated in Firebase but no Firestore profile yet
        // This can happen if registration was interrupted
        return res.status(200).json({
          success: true,
          data: {
            uid:     req.uid,
            email:   req.decodedToken.email || null,
            role:    null,
            status:  null,
            profileExists: false,
          },
        });
      }

      res.status(200).json({
        success: true,
        data: {
          ...profile,
          profileExists: true,
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
