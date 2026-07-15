/**
 * Request Validation Middleware
 * 
 * Uses express-validator to validate and sanitize incoming request data.
 * Each schema is a reusable array of validation chains.
 * 
 * validate() collects all validation errors and returns a 400 before
 * the request ever reaches the route handler.
 */
const { body, validationResult } = require("express-validator");

// ── Generic validator runner ──────────────────────────────────────
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({
      field:   e.path,
      message: e.msg,
    }));
    return res.status(400).json({
      success: false,
      error: {
        code:    "VALIDATION_ERROR",
        message: "Invalid request data",
        details: formatted,
      },
    });
  }
  next();
};

// ── Student Registration Schema ──────────────────────────────────
const registerStudentSchema = [
  body("firstName")
    .trim().notEmpty().withMessage("First name is required")
    .isLength({ max: 50 }).withMessage("First name must be under 50 characters")
    .escape(),
  body("lastName")
    .trim().notEmpty().withMessage("Last name is required")
    .isLength({ max: 50 }).withMessage("Last name must be under 50 characters")
    .escape(),
  body("email")
    .trim().notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage("Invalid phone format"),
  body("college")
    .optional({ values: "falsy" }).trim().isLength({ max: 150 }).escape(),
  body("degree")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("branch")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("graduationYear")
    .optional({ values: "falsy" }).trim()
    .matches(/^\d{4}$/).withMessage("Must be a 4-digit year"),
  body("linkedin").optional({ values: "falsy" }).trim().isURL().withMessage("Invalid URL"),
  body("github").optional({ values: "falsy" }).trim().isURL().withMessage("Invalid URL"),
];

// ── HR Registration Schema ───────────────────────────────────────
const registerHRSchema = [
  body("firstName")
    .trim().notEmpty().withMessage("First name is required")
    .isLength({ max: 50 }).escape(),
  body("lastName")
    .trim().notEmpty().withMessage("Last name is required")
    .isLength({ max: 50 }).escape(),
  body("email")
    .trim().notEmpty().withMessage("Email is required")
    .isEmail().withMessage("Invalid email format")
    .normalizeEmail(),
  body("company")
    .trim().notEmpty().withMessage("Company name is required")
    .isLength({ max: 150 }).escape(),
  body("designation")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("department")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("phone")
    .optional({ values: "falsy" })
    .trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage("Invalid phone format"),
];

// ── Profile Update Schema ────────────────────────────────────────
const updateProfileSchema = [
  body("displayName")
    .optional().trim().isLength({ max: 100 }).escape(),
  body("phone")
    .optional({ values: "falsy" }).trim()
    .matches(/^\+?[1-9]\d{1,14}$/).withMessage("Invalid phone format"),
  body("college")
    .optional({ values: "falsy" }).trim().isLength({ max: 150 }).escape(),
  body("degree")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("branch")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("company")
    .optional({ values: "falsy" }).trim().isLength({ max: 150 }).escape(),
  body("designation")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("department")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("headline")
    .optional({ values: "falsy" }).trim().isLength({ max: 200 }).escape(),
  body("github")
    .optional({ values: "falsy" }).trim(),
  body("linkedin")
    .optional({ values: "falsy" }).trim(),
  body("portfolio")
    .optional({ values: "falsy" }).trim(),
  body("skills")
    .optional().isArray(),
  body("projects")
    .optional().isArray(),
  body("experience")
    .optional().isArray(),
  body("education")
    .optional().isArray(),
  body("preferences")
    .optional().isObject(),
  body("location")
    .optional({ values: "falsy" }).trim().isLength({ max: 150 }).escape(),
  body("photoURL")
    .optional({ values: "falsy" }).trim(),
  body("companySize")
    .optional({ values: "falsy" }).trim().isLength({ max: 50 }).escape(),
  body("industry")
    .optional({ values: "falsy" }).trim().isLength({ max: 100 }).escape(),
  body("website")
    .optional({ values: "falsy" }).trim(),
  body("about")
    .optional({ values: "falsy" }).trim().isLength({ max: 1000 }).escape(),
  body("smtpSettings")
    .optional().isObject(),
  body("recruitmentDefaults")
    .optional().isObject(),
  body("assessmentDefaults")
    .optional().isObject(),
  body("interviewDefaults")
    .optional().isObject(),
  body("notificationPreferences")
    .optional().isObject(),
];

// ── Admin: Create Company Schema ──────────────────────────────────
const createCompanySchema = [
  body("name")
    .trim().notEmpty().withMessage("Company name is required")
    .isLength({ max: 150 }).escape(),
  body("website")
    .trim().notEmpty().withMessage("Company website is required")
    .isURL().withMessage("Website must be a valid URL"),
  body("logo")
    .optional({ values: "falsy" }).trim().isURL().withMessage("Logo must be a valid URL"),
];

// ── Admin: Update Company Schema ──────────────────────────────────
const updateCompanySchema = [
  body("name")
    .optional().trim().isLength({ max: 150 }).escape(),
  body("website")
    .optional().trim().isURL().withMessage("Website must be a valid URL"),
  body("logo")
    .optional({ values: "falsy" }).trim().isURL().withMessage("Logo must be a valid URL"),
  body("status")
    .optional().trim().isIn(["active", "suspended"]).withMessage("Status must be active or suspended"),
];

// ── Admin: Broadcast Announcement Schema ───────────────────────────
const adminNotificationSchema = [
  body("title")
    .trim().notEmpty().withMessage("Announcement title is required")
    .isLength({ max: 150 }).escape(),
  body("message")
    .trim().notEmpty().withMessage("Announcement message is required")
    .isLength({ max: 1000 }).escape(),
  body("targetRole")
    .trim().notEmpty().withMessage("Target role is required")
    .isIn(["student", "hr", "all"]).withMessage("Target role must be student, hr, or all"),
];

// ── Admin: User Account Status Change Schema ──────────────────────
const adminUserStatusSchema = [
  body("status")
    .trim().notEmpty().withMessage("Account status is required")
    .isIn(["active", "pending", "suspended", "rejected"]).withMessage("Status must be active, pending, suspended, or rejected"),
];

// ── Pagination Validation Middleware ──────────────────────────────
const validatePagination = (req, res, next) => {
  let limit = parseInt(req.query.limit, 10);
  let offset = parseInt(req.query.offset, 10);

  if (isNaN(limit) || limit < 1) {
    limit = 20;
  } else if (limit > 100) {
    limit = 100; // hard ceiling constraint to prevent memory/DDoS attacks
  }

  if (isNaN(offset) || offset < 0) {
    offset = 0;
  }

  req.query.limit = limit;
  req.query.offset = offset;
  next();
};

// ── Search Query Sanitization Middleware ──────────────────────────
const validateSearchQuery = (req, res, next) => {
  if (req.query.search) {
    req.query.search = String(req.query.search)
      .trim()
      .replace(/<[^>]*>/g, "") // strip HTML tags
      .substring(0, 100);      // length cap to avoid buffer/regex overflow
  }
  next();
};

module.exports = {
  validate,
  registerStudentSchema,
  registerHRSchema,
  updateProfileSchema,
  createCompanySchema,
  updateCompanySchema,
  adminNotificationSchema,
  adminUserStatusSchema,
  validatePagination,
  validateSearchQuery,
};
