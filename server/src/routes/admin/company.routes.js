/**
 * Company Management Router (Admin)
 * 
 * GET    /api/admin/companies
 * POST   /api/admin/companies
 * PATCH  /api/admin/companies/:id
 * PATCH  /api/admin/companies/:id/status
 * DELETE /api/admin/companies/:id
 * GET    /api/admin/companies/:id/hrs
 * GET    /api/admin/companies/:id/stats
 */
const express = require("express");
const router  = express.Router();

const adminService       = require("../../services/admin.service");
const { logAdminAction } = require("../../middleware/audit");
const { validate, createCompanySchema, updateCompanySchema, validatePagination, validateSearchQuery } = require("../../middleware/validation");

// ── GET /api/admin/companies ─────────────────────────────────────
// List companies with search and status filters
router.get("/", validatePagination, validateSearchQuery, async (req, res, next) => {
  try {
    const { search, status, limit, offset } = req.query;
    const result = await adminService.getCompanyList(search, status, limit, offset);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/admin/companies ────────────────────────────────────
// Register a new company manually on the platform
router.post("/", createCompanySchema, validate, async (req, res, next) => {
  try {
    const result = await adminService.createCompanyRecord(req.body);

    await logAdminAction(req, "COMPANY_CREATED", result.id, "company", {
      name:    result.name,
      website: result.website,
    });

    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/companies/:id ───────────────────────────────
// Edit company metadata details
router.patch("/:id", updateCompanySchema, validate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await adminService.updateCompanyRecord(id, req.body);

    await logAdminAction(req, "COMPANY_UPDATED", id, "company", {
      updates: req.body,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── PATCH /api/admin/companies/:id/status ────────────────────────
// Suspend or reactivate company profile access
router.patch("/:id/status", updateCompanySchema, validate, async (req, res, next) => {
  try {
    const { id }     = req.params;
    const { status } = req.body;

    const result = await adminService.updateCompanyRecord(id, { status });

    await logAdminAction(req, "COMPANY_STATUS_CHANGED", id, "company", {
      status,
    });

    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/admin/companies/:id ──────────────────────────────
// Permanently remove company record
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    await adminService.deleteCompanyRecord(id);

    await logAdminAction(req, "COMPANY_DELETED", id, "company");

    res.json({ success: true, message: "Company profile deleted successfully" });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/companies/:id/hrs ─────────────────────────────
// Get all HR personnel associated with a company
router.get("/:id/hrs", async (req, res, next) => {
  try {
    const { id } = req.params;
    // Get company details to read its name
    const companies = await adminService.getCompanyList("", "", 1000, 0);
    const company = companies.data.find(c => c.id === id);

    if (!company) {
      return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Company not found" } });
    }

    const hrs = await adminService.getCompanyHRsList(company.name);
    res.json({ success: true, data: hrs });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/admin/companies/:id/stats ───────────────────────────
// View job count and hiring metrics for a company
router.get("/:id/stats", async (req, res, next) => {
  try {
    const { id } = req.params;
    const companies = await adminService.getCompanyList("", "", 1000, 0);
    const company = companies.data.find(c => c.id === id);

    if (!company) {
      return res.status(404).json({ success: false, error: { code: "NOT_FOUND", message: "Company not found" } });
    }

    const stats = await adminService.getCompanyStatistics(id, company.name);
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
