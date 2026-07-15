/**
 * Admin Service (Server-side)
 * 
 * Handles business logic, Firestore transactions, and data aggregation for administrative tasks.
 */
const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ConflictError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const pruneUserProfile = (user) => {
  if (!user) return null;
  return {
    uid:            user.uid || user.id,
    email:          user.email || "",
    displayName:    user.displayName || "",
    firstName:      user.firstName || "",
    lastName:       user.lastName || "",
    role:           user.role,
    status:         user.status,
    phone:          user.phone || null,
    company:        user.company || null,
    designation:    user.designation || null,
    department:     user.department || null,
    college:        user.college || null,
    degree:         user.degree || null,
    branch:         user.branch || null,
    graduationYear: user.graduationYear || null,
    linkedin:       user.linkedin || null,
    github:         user.github || null,
    createdAt:      user.createdAt,
    updatedAt:      user.updatedAt,
  };
};

const pruneCompanyProfile = (company) => {
  if (!company) return null;
  return {
    id:        company.id,
    name:      company.name,
    website:   company.website || null,
    logo:      company.logo || null,
    status:    company.status,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
  };
};

// ── Platform Aggregated Metrics ──────────────────────────────────
const getSummaryStats = async () => {
  try {
    // 1. Students Count
    const studentSnap = await db.collection("users")
      .where("role", "==", "student")
      .count()
      .get();
    const totalStudents = studentSnap.data().count;

    // 2. HRs Count
    const hrSnap = await db.collection("users")
      .where("role", "==", "hr")
      .count()
      .get();
    const totalHRs = hrSnap.data().count;

    // 3. Pending HR registrations
    const pendingHR = await db.collection("users")
      .where("role", "==", "hr")
      .where("status", "==", "pending")
      .count()
      .get();
    const pendingHRRequests = pendingHR.data().count;

    // 4. Companies
    const companySnap = await db.collection("companies").count().get();
    const totalCompanies = companySnap.data().count;

    // 5. Recruitments / Jobs (Active, Closed)
    const activeJobsSnap = await db.collection("recruitments")
      .where("status", "==", "active")
      .count()
      .get();
    const activeJobs = activeJobsSnap.data().count;

    const closedJobsSnap = await db.collection("recruitments")
      .where("status", "==", "closed")
      .count()
      .get();
    const closedJobs = closedJobsSnap.data().count;

    // 6. Applications / Interviews / Offers / Hires
    const appSnap = await db.collection("applications").count().get();
    const applications = appSnap.data().count;

    const interviewSnap = await db.collection("applications")
      .where("status", "==", "interview")
      .count()
      .get();
    const interviews = interviewSnap.data().count;

    const offersSnap = await db.collection("applications")
      .where("status", "==", "offered")
      .count()
      .get();
    const offersSent = offersSnap.data().count;

    const hiresSnap = await db.collection("applications")
      .where("status", "==", "hired")
      .count()
      .get();
    const hiresCompleted = hiresSnap.data().count;

    return {
      totalStudents,
      totalHRs,
      totalCompanies,
      activeJobs,
      closedJobs,
      pendingHRRequests,
      applications,
      interviews,
      offersSent,
      hiresCompleted,
    };
  } catch (err) {
    logger.error(`[AdminService] Summary stats failed: ${err.message}`);
    // return zeros as fallback rather than throwing a breaking error
    return {
      totalStudents: 0,
      totalHRs: 0,
      totalCompanies: 0,
      activeJobs: 0,
      closedJobs: 0,
      pendingHRRequests: 0,
      applications: 0,
      interviews: 0,
      offersSent: 0,
      hiresCompleted: 0,
    };
  }
};

// ── Students Management ──────────────────────────────────────────
const getStudentsList = async (search = "", status = "", limit = 20, offset = 0) => {
  let query = db.collection("users").where("role", "==", "student");
  const snapshot = await query.get();
  let students = snapshot.docs.map(d => pruneUserProfile({ id: d.id, ...d.data() }));

  // Filter status in-memory to bypass composite index requirement
  if (status) {
    students = students.filter(st => st.status === status);
  }

  // Sort in-memory to bypass index requirement
  students.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  // In-memory filter for search if Firestore prefix indexing is not set up
  if (search) {
    const s = search.toLowerCase();
    students = students.filter(
      st => st.displayName?.toLowerCase().includes(s) || st.email?.toLowerCase().includes(s)
    );
  }

  // Apply paged slices
  const total = students.length;
  const data = students.slice(Number(offset), Number(offset) + Number(limit));

  return { total, data };
};

// ── HR Management ────────────────────────────────────────────────
const getHRList = async (search = "", status = "", limit = 20, offset = 0) => {
  let query = db.collection("users").where("role", "==", "hr");

  const snapshot = await query.get();
  let hrs = snapshot.docs.map(d => pruneUserProfile({ id: d.id, ...d.data() }));

  // Filter status in-memory to bypass composite index requirement
  if (status) {
    hrs = hrs.filter(h => h.status === status);
  }

  // Sort in-memory to bypass index requirement
  hrs.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  if (search) {
    const s = search.toLowerCase();
    hrs = hrs.filter(
      h => h.displayName?.toLowerCase().includes(s) || 
           h.email?.toLowerCase().includes(s) || 
           h.company?.toLowerCase().includes(s)
    );
  }

  const total = hrs.length;
  const data = hrs.slice(Number(offset), Number(offset) + Number(limit));

  return { total, data };
};

// ── Admins Management ────────────────────────────────────────────
const getAdminsList = async (search = "", status = "", limit = 20, offset = 0) => {
  let query = db.collection("users").where("role", "==", "admin");

  const snapshot = await query.get();
  let admins = snapshot.docs.map(d => pruneUserProfile({ id: d.id, ...d.data() }));

  // Filter status in-memory to bypass composite index requirement
  if (status) {
    admins = admins.filter(a => a.status === status);
  }

  // Sort in-memory to bypass index requirement
  admins.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  if (search) {
    const s = search.toLowerCase();
    admins = admins.filter(
      a => a.displayName?.toLowerCase().includes(s) || a.email?.toLowerCase().includes(s)
    );
  }

  const total = admins.length;
  const data = admins.slice(Number(offset), Number(offset) + Number(limit));
  return { total, data };
};

// ── Company Management ───────────────────────────────────────────
const getCompanyList = async (search = "", status = "", limit = 20, offset = 0) => {
  let query = db.collection("companies");

  const snapshot = await query.get();
  let companies = snapshot.docs.map(d => pruneCompanyProfile({ id: d.id, ...d.data() }));

  // Filter status in-memory to bypass composite index requirement
  if (status) {
    companies = companies.filter(c => c.status === status);
  }

  // Sort in-memory to bypass index requirement
  companies.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  if (search) {
    const s = search.toLowerCase();
    companies = companies.filter(c => c.name?.toLowerCase().includes(s));
  }

  const total = companies.length;
  const data = companies.slice(Number(offset), Number(offset) + Number(limit));

  return { total, data };
};

const createCompanyRecord = async (data) => {
  // Check duplicate by name
  const existing = await db.collection("companies").where("name", "==", data.name).get();
  if (!existing.empty) {
    throw new ConflictError("A company with this name already exists");
  }

  const id = db.collection("companies").doc().id;
  const newCompany = {
    id,
    name:      data.name,
    website:   data.website,
    logo:      data.logo || null,
    status:    "active",
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.collection("companies").doc(id).set(newCompany);
  return pruneCompanyProfile(newCompany);
};

const updateCompanyRecord = async (id, updates) => {
  const docRef = db.collection("companies").doc(id);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Company");

  const { id: _id, createdAt, ...safeUpdates } = updates;

  await docRef.update({
    ...safeUpdates,
    updatedAt: FieldValue.serverTimestamp(),
  });

  const updatedDoc = await docRef.get();
  return pruneCompanyProfile({ id, ...updatedDoc.data() });
};

const deleteCompanyRecord = async (id) => {
  const docRef = db.collection("companies").doc(id);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Company");
  await docRef.delete();
};

const getCompanyHRsList = async (companyName) => {
  const snapshot = await db.collection("users")
    .where("role", "==", "hr")
    .where("company", "==", companyName)
    .get();
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
};

const getCompanyStatistics = async (companyId, companyName) => {
  // Drives count
  const activeJobsSnap = await db.collection("recruitments")
    .where("companyId", "==", companyId)
    .where("status", "==", "active")
    .count().get();

  // Hires completed count
  const hiresSnap = await db.collection("applications")
    .where("status", "==", "hired")
    .count().get();

  return {
    activeJobs: activeJobsSnap.data().count,
    hires:      hiresSnap.data().count,
  };
};

// ── Job / Recruitment Monitoring ─────────────────────────────────
const getJobList = async (search = "", status = "", limit = 20, offset = 0) => {
  let query = db.collection("recruitments");

  const snapshot = await query.get();
  let jobs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

  // Filter status in-memory to bypass composite index requirement
  if (status) {
    jobs = jobs.filter(j => j.status === status);
  }

  // Sort in-memory to bypass index requirement
  jobs.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  if (search) {
    const s = search.toLowerCase();
    jobs = jobs.filter(
      j => j.title?.toLowerCase().includes(s) || j.companyName?.toLowerCase().includes(s)
    );
  }

  const total = jobs.length;
  const data = jobs.slice(Number(offset), Number(offset) + Number(limit));

  return { total, data };
};

const updateJobStatus = async (id, status) => {
  const docRef = db.collection("recruitments").doc(id);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Recruitment job");

  await docRef.update({
    status,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id, status };
};

// ── System Broadcast Announcements ────────────────────────────────
const createSystemNotification = async (senderId, data) => {
  const id = db.collection("notifications").doc().id;
  const announcement = {
    id,
    targetRole: data.targetRole, // student, hr, all
    title:      data.title,
    message:    data.message,
    senderId,
    createdAt:  FieldValue.serverTimestamp(),
  };

  await db.collection("notifications").doc(id).set(announcement);
  return announcement;
};

// ── Immutable Audit Log Fetch ────────────────────────────────────
const getAuditLogsList = async (limit = 50, offset = 0, adminId = "") => {
  let query = db.collection("audit_logs");
  if (adminId) {
    query = query.where("adminId", "==", adminId);
  }
  const snapshot = await query
    .orderBy("createdAt", "desc")
    .limit(limit)
    .offset(offset)
    .get();

  const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  return data;
};

module.exports = {
  getSummaryStats,
  getStudentsList,
  getHRList,
  getAdminsList,
  getCompanyList,
  createCompanyRecord,
  updateCompanyRecord,
  deleteCompanyRecord,
  getCompanyHRsList,
  getCompanyStatistics,
  getJobList,
  updateJobStatus,
  createSystemNotification,
  getAuditLogsList,
};
