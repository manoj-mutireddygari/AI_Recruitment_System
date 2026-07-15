/**
 * System Settings & AI Configuration Router (Admin)
 * 
 * GET  /api/admin/config
 * POST /api/admin/config
 */
const express = require("express");
const router  = express.Router();

const { db } = require("../../config/firebase");
const { logAdminAction } = require("../../middleware/audit");

// ── GET /api/admin/config ────────────────────────────────────────
// Retrieve global system settings and AI config parameters
router.get("/", async (req, res, next) => {
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc    = await docRef.get();
    
    // Default values if not initialized in Firestore
    const defaults = {
      platformName:   "Elevate",
      timezone:       "UTC",
      language:       "English (US)",
      supportEmail:   "support@elevate.com",
      statusMessage:  "",
      selectedModel:  "gpt-4o",
      fallbackModel:  "gpt-3.5-turbo",
      maxTokens:      4096,
      threshold:      70,
      biasThreshold:  60,
      mfaEnforced:    false,
      sessionTimeout: "8",
    };

    if (!doc.exists) {
      return res.json({ success: true, data: defaults });
    }

    res.json({ success: true, data: { ...defaults, ...doc.data() } });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/admin/config ───────────────────────────────────────
// Update system settings and audit the changes
router.post("/", async (req, res, next) => {
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc    = await docRef.get();
    const before = doc.exists ? doc.data() : {};

    const updates = {
      ...req.body,
      updatedAt: new Date().toISOString(),
    };

    await docRef.set(updates, { merge: true });

    // Audit log
    await logAdminAction(req, "SETTINGS_UPDATED", "settings", "system_config", {
      before,
      after: updates,
    });

    res.json({ success: true, message: "Settings saved successfully", data: updates });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
