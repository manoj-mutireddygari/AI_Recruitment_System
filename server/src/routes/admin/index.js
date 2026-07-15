/**
 * Admin Base Router
 * 
 * Enforces strict verification and authentication checks:
 *   verifyToken -> requireRole(["admin"]) -> requireActiveStatus
 * All administrative sub-routes mount under this parent gate.
 */
const express = require("express");
const router  = express.Router();

const { verifyToken }         = require("../../middleware/auth");
const { requireRole }         = require("../../middleware/roleAuth");
const { requireActiveStatus } = require("../../middleware/statusCheck");

// Mount Admin Gateways globally for all endpoints in this module
router.use(verifyToken);
router.use(requireRole(["admin"]));
router.use(requireActiveStatus);

// Sub-router imports
const hrRoutes           = require("./hr.routes");
const userRoutes         = require("./user.routes");
const companyRoutes      = require("./company.routes");
const jobRoutes          = require("./job.routes");
const analyticsRoutes    = require("./analytics.routes");
const notificationRoutes = require("./notification.routes");
const auditRoutes        = require("./audit.routes");
const configRoutes       = require("./config.routes");

// Bind sub-routers
router.use("/hr",            hrRoutes);
router.use("/users",         userRoutes);
router.use("/companies",     companyRoutes);
router.use("/jobs",          jobRoutes);
router.use("/analytics",     analyticsRoutes);
router.use("/notifications", notificationRoutes);
router.use("/audit-logs",    auditRoutes);
router.use("/config",        configRoutes);

module.exports = router;
