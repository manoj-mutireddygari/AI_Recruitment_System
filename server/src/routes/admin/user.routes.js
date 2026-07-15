/**
 * Student User Management Router (Admin)
 * 
 * GET    /api/admin/users/students
 * PATCH  /api/admin/users/students/:uid/status
 * DELETE /api/admin/users/students/:uid
 * GET    /api/admin/users/students/:uid/applications
 */
const express = require("express");
const router  = express.Router();

const adminService       = require("../../services/admin.service");
const userService        = require("../../services/user.service");
const { logAdminAction } = require("../../middleware/audit");
const { validate, adminUserStatusSchema, validatePagination, validateSearchQuery } = require("../../middleware/validation");
const { auth: firebaseAuth, db }          = require("../../config/firebase");

// Helper to intercept Firebase Auth SDK creation errors and map to clean 400s
const handleFirebaseError = (err, res, next) => {
  if (err.code && err.code.startsWith("auth/")) {
    let msg = err.message;
    if (err.code === "auth/invalid-phone-number") {
      msg = "Invalid phone number format. It must follow E.164 standard (e.g. +919985408139).";
    } else if (err.code === "auth/email-already-exists") {
      msg = "A user account with this email address already exists.";
    } else if (err.code === "auth/invalid-password") {
      msg = "Password must be at least 6 characters long.";
    } else if (err.code === "auth/invalid-email") {
      msg = "Provided email address is invalid.";
    } else if (err.code === "auth/weak-password") {
      msg = "The password is too weak. Please use a stronger password.";
    }
    return res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: msg }
    });
  }
  next(err);
};

// ── GET /api/admin/users/students ────────────────────────────────
// List and filter student candidate profiles with paging and search
router.get("/students", validatePagination, validateSearchQuery, async (req, res, next) => {
  try {
    const { search, status, limit, offset } = req.query;
    const result = await adminService.getStudentsList(search, status, limit, offset);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/users/students/:uid/status ──────────────────
// Suspend or reactivate student candidate account
router.patch("/students/:uid/status", adminUserStatusSchema, validate, async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const { status } = req.body;

    const userBefore = await userService.getUserById(uid);
    const result     = await userService.updateUserStatus(uid, status);

    // Audit log
    await logAdminAction(req, "STUDENT_STATUS_CHANGED", uid, "user", {
      oldStatus: userBefore.status,
      newStatus: status,
      email:     userBefore.email,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/admin/users/students/:uid ────────────────────────
// Permanently delete student account
router.delete("/students/:uid", async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const userBefore = await userService.getUserById(uid);

    // 1. Purge from Firebase Auth
    await firebaseAuth.deleteUser(uid);
    // 2. Delete from Firestore users collection
    await db.collection("users").doc(uid).delete();

    // Audit log
    await logAdminAction(req, "STUDENT_DELETED", uid, "user", {
      email: userBefore.email,
    });

    res.json({ success: true, message: "Student candidate account permanently deleted" });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/users/students/:uid/applications ──────────────
// Read student's applications and assessment history
router.get("/students/:uid/applications", async (req, res, next) => {
  try {
    const { uid } = req.params;
    
    // Validate student exists
    await userService.getUserById(uid);

    // Retrieve applications
    const snapshot = await db.collection("applications")
      .where("candidateId", "==", uid)
      .orderBy("createdAt", "desc")
      .get();

    const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/users/admins ──────────────────────────────────
// List and filter administrator profiles
router.get("/admins", validatePagination, validateSearchQuery, async (req, res, next) => {
  try {
    const { search, status, limit, offset } = req.query;
    const result = await adminService.getAdminsList(search, status, limit, offset);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/admin/users/students ────────────────────────────────
// Manually register a student candidate account
router.post("/students", async (req, res, next) => {
  try {
    const { email, password, displayName, phone, college, department, graduationYear } = req.body;
    
    if (!email || !password || !displayName) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Email, password, and full name are required." } });
    }

    // 1. Create in Firebase Auth
    const userRecord = await firebaseAuth.createUser({
      email,
      password,
      displayName,
      phoneNumber: phone || undefined,
    });

    // 2. Create in Firestore users
    const profile = {
      uid:            userRecord.uid,
      email,
      displayName,
      role:           "student",
      status:         "active",
      phone:          phone || null,
      college:        college || null,
      department:     department || null,
      graduationYear: graduationYear || null,
      createdAt:      new Date().toISOString(),
      updatedAt:      new Date().toISOString(),
    };
    await db.collection("users").doc(userRecord.uid).set(profile);

    // Audit log
    await logAdminAction(req, "STUDENT_CREATED", userRecord.uid, "user", { email });

    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    handleFirebaseError(err, res, next);
  }
});

// ── POST /api/admin/users/hr ──────────────────────────────────────
// Manually register an HR recruiter account
router.post("/hr", async (req, res, next) => {
  try {
    const { email, password, displayName, phone, company, designation } = req.body;
    
    if (!email || !password || !displayName || !company) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Email, password, name, and company are required." } });
    }

    // 1. Create in Firebase Auth
    const userRecord = await firebaseAuth.createUser({
      email,
      password,
      displayName,
      phoneNumber: phone || undefined,
    });

    // 2. Create in Firestore users
    const profile = {
      uid:            userRecord.uid,
      email,
      displayName,
      role:           "hr",
      status:         "active",
      phone:          phone || null,
      company,
      designation:    designation || null,
      createdAt:      new Date().toISOString(),
      updatedAt:      new Date().toISOString(),
    };
    await db.collection("users").doc(userRecord.uid).set(profile);

    // Audit log
    await logAdminAction(req, "HR_CREATED", userRecord.uid, "user", { email, company });

    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    handleFirebaseError(err, res, next);
  }
});

// ── POST /api/admin/users/admins ──────────────────────────────────
// Manually register an administrator account
router.post("/admins", async (req, res, next) => {
  try {
    const { email, password, displayName, phone } = req.body;
    
    if (!email || !password || !displayName) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Email, password, and name are required." } });
    }

    // 1. Create in Firebase Auth
    const userRecord = await firebaseAuth.createUser({
      email,
      password,
      displayName,
      phoneNumber: phone || undefined,
    });

    // 2. Create in Firestore users
    const profile = {
      uid:         userRecord.uid,
      email,
      displayName,
      role:        "admin",
      status:      "active",
      phone:       phone || null,
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
    };
    await db.collection("users").doc(userRecord.uid).set(profile);

    // Audit log
    await logAdminAction(req, "ADMIN_CREATED", userRecord.uid, "user", { email });

    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    handleFirebaseError(err, res, next);
  }
});

// ── PATCH /api/admin/users/admins/:uid/status ─────────────────────
// Update admin status
router.patch("/admins/:uid/status", adminUserStatusSchema, validate, async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const { status } = req.body;

    const userBefore = await userService.getUserById(uid);
    const result     = await userService.updateUserStatus(uid, status);

    // Audit log
    await logAdminAction(req, "ADMIN_STATUS_CHANGED", uid, "user", {
      oldStatus: userBefore.status,
      newStatus: status,
      email:     userBefore.email,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/admin/users/admins/:uid ───────────────────────────
// Delete admin account
router.delete("/admins/:uid", async (req, res, next) => {
  try {
    const { uid }    = req.params;
    const userBefore = await userService.getUserById(uid);

    await firebaseAuth.deleteUser(uid);
    await db.collection("users").doc(uid).delete();

    // Audit log
    await logAdminAction(req, "ADMIN_DELETED", uid, "user", {
      email: userBefore.email,
    });

    res.json({ success: true, message: "Administrator account permanently deleted" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
