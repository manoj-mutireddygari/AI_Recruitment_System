/**
 * HR Management Router (Admin)
 * 
 * GET    /api/admin/hr
 * PATCH  /api/admin/hr/:uid/status
 * DELETE /api/admin/hr/:uid
 */
const express = require("express");
const router  = express.Router();

const adminService       = require("../../services/admin.service");
const userService        = require("../../services/user.service");
const { logAdminAction } = require("../../middleware/audit");
const { validate, adminUserStatusSchema, validatePagination, validateSearchQuery } = require("../../middleware/validation");
const { auth: firebaseAuth, db }          = require("../../config/firebase");

// ── GET /api/admin/hr ────────────────────────────────────────────
// List and filter HR accounts by status or search keyword
router.get("/", validatePagination, validateSearchQuery, async (req, res, next) => {
  try {
    const { search, status, limit, offset } = req.query;
    const result = await adminService.getHRList(search, status, limit, offset);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/hr/:uid/status ──────────────────────────────
// Approve, Reject, Suspend, or Reactivate recruiter accounts
router.patch("/:uid/status", adminUserStatusSchema, validate, async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const { status } = req.body;

    const userBefore = await userService.getUserById(uid);
    const result     = await userService.updateUserStatus(uid, status);

    // Log action with old and new values
    await logAdminAction(req, "HR_STATUS_CHANGED", uid, "user", {
      oldStatus: userBefore.status,
      newStatus: status,
      company:   userBefore.company,
      email:     userBefore.email,
    });

    // Send status change notification email via SMTP
    const emailService = require("../../services/email.service");
    const hrName = userBefore.displayName || `${userBefore.firstName || ""} ${userBefore.lastName || ""}`.trim() || "Recruiter";
    
    if (status === "active") {
      await emailService.sendMail(
        userBefore.email,
        "Account Approved – Welcome to Elevate",
        `<h3>Hi ${hrName},</h3>
        <p>Congratulations! Your recruiter account for <strong>${userBefore.company || "your organization"}</strong> has been approved by the administrators.</p>
        <p>You can now log in to the HR Portal, create company profiles, publish job postings, and launch proctored candidate assessments.</p>
        <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/hr-login">Click here to log in to the Recruiter Portal</a></p>
        <p>Best regards,<br/>The Elevate Team</p>`
      );
    } else if (status === "rejected") {
      await emailService.sendMail(
        userBefore.email,
        "Registration Status – Elevate Recruitment",
        `<h3>Hi ${hrName},</h3>
        <p>Thank you for your interest in Elevate.</p>
        <p>We regret to inform you that your recruiter registration request has been declined at this time. If you believe this is a mistake or have questions, please reach out to our platform support team.</p>
        <p>Best regards,<br/>The Elevate Team</p>`
      );
    }

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/admin/hr/:uid ────────────────────────────────────
// Permanently purge HR account from Firebase Auth and Firestore
router.delete("/:uid", async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const userBefore = await userService.getUserById(uid);

    // 1. Purge from Firebase Auth
    await firebaseAuth.deleteUser(uid);
    // 2. Delete from Firestore users collection
    await db.collection("users").doc(uid).delete();

    // Audit log write
    await logAdminAction(req, "HR_DELETED", uid, "user", {
      email:   userBefore.email,
      company: userBefore.company,
    });

    res.json({ success: true, message: "HR account permanently deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
