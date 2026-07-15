/**
 * HR Service (Server-side)
 * 
 * Handles recruitment creation, candidate status changes, templates, and company preferences.
 */
const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ConflictError, ForbiddenError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const formatDate = (date = new Date()) => {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
};

/**
 * Get company recruitment metrics dashboard summary
 */
const getDashboardSummary = async (companyName) => {
  try {
    if (!companyName) {
      return {
        activeRecruitments: 0,
        totalApplications: 0,
        inScreening: 0,
        inMCQ: 0,
        inCoding: 0,
        inInterview: 0,
        offersPending: 0,
        hired: 0
      };
    }

    // 1. Active recruitments
    const activeJobsSnap = await db.collection("recruitments")
      .where("companyName", "==", companyName)
      .where("status", "==", "active")
      .count()
      .get();
    const activeRecruitments = activeJobsSnap.data().count;

    // 2. Load applications for this company
    const appsSnap = await db.collection("applications")
      .where("companyName", "==", companyName)
      .get();
    
    let totalApplications = 0;
    let inScreening = 0;
    let inMCQ = 0;
    let inCoding = 0;
    let inInterview = 0;
    let offersPending = 0;
    let hired = 0;

    appsSnap.docs.forEach(doc => {
      const data = doc.data();
      totalApplications++;
      const status = data.status;
      if (status === "review" || status === "applied") inScreening++;
      else if (status === "round1") inMCQ++;
      else if (status === "round2") inCoding++;
      else if (status === "round3" || status === "interview") inInterview++;
      else if (status === "offered") offersPending++;
      else if (status === "hired" || status === "selected") hired++;
    });

    return {
      activeRecruitments,
      totalApplications,
      inScreening,
      inMCQ,
      inCoding,
      inInterview,
      offersPending,
      hired
    };
  } catch (err) {
    logger.error(`[HRService] Dashboard summary failed: ${err.message}`);
    return {
      activeRecruitments: 0,
      totalApplications: 0,
      inScreening: 0,
      inMCQ: 0,
      inCoding: 0,
      inInterview: 0,
      offersPending: 0,
      hired: 0
    };
  }
};

/**
 * List all company recruitments
 */
const getRecruitments = async (companyName) => {
  const snapshot = await db.collection("recruitments")
    .where("companyName", "==", companyName)
    .get();
  
  const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Sort in-memory by createdAt desc
  list.sort((a, b) => {
    const timeA = a.createdAt ? new Date(a.createdAt._seconds ? a.createdAt._seconds * 1000 : a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt._seconds ? b.createdAt._seconds * 1000 : b.createdAt).getTime() : 0;
    return timeB - timeA;
  });

  return list;
};

/**
 * Create recruitment drive
 */
const createRecruitment = async (hrUid, companyName, data) => {
  const id = db.collection("recruitments").doc().id;
  const newRecruitment = {
    id,
    companyName,
    title: data.title,
    department: data.department,
    location: data.location,
    empType: data.empType || "Full-time",
    expLevel: data.expLevel || "Entry",
    salary: data.salaryMin && data.salaryMax ? `$${data.salaryMin} - $${data.salaryMax}` : "Not Specified",
    salaryMin: Number(data.salaryMin) || 0,
    salaryMax: Number(data.salaryMax) || 0,
    vacancies: Number(data.vacancies) || 1,
    deadline: data.deadline || formatDate(),
    description: data.description || "",
    requiredSkills: data.requiredSkills || [],
    preferredSkills: data.preferredSkills || [],
    skills: data.requiredSkills || [],
    benefits: data.benefits || [],
    visibility: data.visibility || "public",
    recruitmentCode: data.recruitmentCode || "",
    inviteEmails: data.inviteEmails || [],
    status: data.status || "active",
    applicants: 0,
    rounds: ["Resume Screening", "MCQ Assessment", "Coding Challenge", "Technical Interview", "Offer"],
    hrId: hrUid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  };

  await db.collection("recruitments").doc(id).set(newRecruitment);

  // If email invitations exist, populate invitations collection
  if (data.inviteEmails && data.inviteEmails.length > 0) {
    const batch = db.batch();
    data.inviteEmails.forEach(email => {
      const inviteId = db.collection("invitations").doc().id;
      batch.set(db.collection("invitations").doc(inviteId), {
        id: inviteId,
        recruitmentId: id,
        company: companyName,
        role: data.title,
        location: data.location,
        studentEmail: email,
        status: "pending",
        sentAt: formatDate(),
        expiresAt: data.deadline || formatDate(),
        createdAt: FieldValue.serverTimestamp()
      });
    });
    await batch.commit();
  }

  return newRecruitment;
};

/**
 * Update recruitment details
 */
const updateRecruitment = async (recruitmentId, companyName, updates) => {
  const docRef = db.collection("recruitments").doc(recruitmentId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Recruitment");

  const data = doc.data();
  if (data.companyName !== companyName) throw new ForbiddenError("Access denied");

  const { id: _id, companyName: _cName, hrId, createdAt, ...safeUpdates } = updates;

  await docRef.update({
    ...safeUpdates,
    updatedAt: FieldValue.serverTimestamp()
  });

  return { id: recruitmentId, ...data, ...safeUpdates };
};

/**
 * Get workspace candidates list and stats
 */
const getRecruitmentWorkspace = async (recruitmentId, companyName) => {
  const doc = await db.collection("recruitments").doc(recruitmentId).get();
  if (!doc.exists) throw new NotFoundError("Recruitment");

  const recruitData = doc.data();
  if (recruitData.companyName !== companyName) throw new ForbiddenError("Access denied");

  const appsSnap = await db.collection("applications")
    .where("recruitmentId", "==", recruitmentId)
    .get();
  
  const applicants = appsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  // Funnel breakdown stats
  const stats = {
    total: applicants.length,
    screening: applicants.filter(a => ["applied", "review"].includes(a.status)).length,
    mcq: applicants.filter(a => a.status === "round1").length,
    coding: applicants.filter(a => a.status === "round2").length,
    interview: applicants.filter(a => ["round3", "interview"].includes(a.status)).length,
    offered: applicants.filter(a => a.status === "offered").length,
    hired: applicants.filter(a => ["hired", "selected"].includes(a.status)).length,
    rejected: applicants.filter(a => a.status === "rejected").length
  };

  return {
    recruitment: { id: doc.id, ...recruitData },
    applicants,
    stats
  };
};

/**
 * Fetch candidates database
 */
const getCandidates = async (companyName) => {
  const appsSnap = await db.collection("applications")
    .where("companyName", "==", companyName)
    .get();
  return appsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Advance candidate pipeline round
 */
const matchStep = (stepLabel, stageLabel) => {
  const s = stepLabel.toLowerCase();
  const t = stageLabel.toLowerCase();
  if (t.includes("mcq") && s.includes("mcq")) return true;
  if ((t.includes("coding") || t.includes("challenge") || t.includes("evaluation")) && (s.includes("coding") || s.includes("challenge") || s.includes("evaluation"))) return true;
  if ((t.includes("interview") || t.includes("alignment") || t.includes("architecture")) && (s.includes("interview") || s.includes("alignment") || s.includes("architecture"))) return true;
  if (t.includes("offer") && s.includes("offer")) return true;
  return s === t || s.includes(t) || t.includes(s);
};

const getActionDetails = (label) => {
  const s = label.toLowerCase();
  if (s.includes("mcq")) {
    return { actionText: "Enter MCQ Assessment", actionPath: "/student/mcq-test" };
  }
  if (s.includes("coding") || s.includes("challenge") || s.includes("evaluation")) {
    return { actionText: "Enter Coding Challenge", actionPath: "/student/coding-challenges" };
  }
  if (s.includes("interview") || s.includes("alignment") || s.includes("architecture")) {
    return { actionText: "Join Interview Lobby", actionPath: "/student/meetings" };
  }
  if (s.includes("offer")) {
    return { actionText: "View Offer Letter", actionPath: "/student/offer" };
  }
  return {};
};

const updateApplicationStage = async (appId, companyName, status, stageLabel) => {
  const docRef = db.collection("applications").doc(appId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Application");

  const data = doc.data();
  if (data.companyName !== companyName) throw new ForbiddenError("Access denied");

  // If status is advance, mark previous as completed, next as active
  let updatedTimeline = (data.timeline || []).map(step => {
    if (matchStep(step.label, stageLabel)) {
      const actions = getActionDetails(step.label);
      return { ...step, status: "active", date: formatDate(), ...actions };
    }
    // Auto-complete previous rounds if advancing
    if (status !== "rejected" && step.status === "active") {
      return { ...step, status: "completed", date: formatDate(), actionText: null, actionPath: null };
    }
    return step;
  });

  if (status === "rejected") {
    updatedTimeline = (data.timeline || []).map(step => {
      if (step.status === "active") {
        return { ...step, status: "locked", actionText: null, actionPath: null };
      }
      return step;
    });
    // Add reject marker
    updatedTimeline.push({
      label: "Rejected",
      desc: "Application was not selected to advance further.",
      status: "completed",
      date: formatDate()
    });
  }

  await docRef.update({
    status,
    stageLabel,
    timeline: updatedTimeline,
    updatedAt: FieldValue.serverTimestamp()
  });

  return { id: appId, status, stageLabel };
};

/**
 * Add note/log to candidate portfolio
 */
const addApplicationNote = async (appId, companyName, authorName, content) => {
  const docRef = db.collection("applications").doc(appId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Application");

  const data = doc.data();
  if (data.companyName !== companyName) throw new ForbiddenError("Access denied");

  const note = {
    id: db.collection("applications").doc().id,
    author: authorName,
    content,
    date: formatDate()
  };

  await docRef.update({
    recruiterNotes: FieldValue.arrayUnion(note),
    updatedAt: FieldValue.serverTimestamp()
  });

  return note;
};

/**
 * Fetch company templates
 */
const getTemplates = async (companyName) => {
  const snapshot = await db.collection("templates")
    .where("companyName", "in", [companyName, "system"])
    .get();
  
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Create/update company JD, email or offer templates
 */
const createOrUpdateTemplate = async (companyName, templateId, data) => {
  const templatesRef = db.collection("templates");
  const docId = templateId || templatesRef.doc().id;

  const templatePayload = {
    id: docId,
    name: data.name,
    type: data.type,
    content: data.content || "",
    companyName,
    updatedAt: formatDate()
  };

  await templatesRef.doc(docId).set(templatePayload, { merge: true });
  return templatePayload;
};

module.exports = {
  getDashboardSummary,
  getRecruitments,
  createRecruitment,
  updateRecruitment,
  getRecruitmentWorkspace,
  getCandidates,
  updateApplicationStage,
  addApplicationNote,
  getTemplates,
  createOrUpdateTemplate
};
