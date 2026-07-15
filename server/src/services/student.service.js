/**
 * Student Service (Server-side)
 * 
 * Handles database operations for Student dashboards, applications, invitations, and document storage.
 */
const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ConflictError, ForbiddenError } = require("../utils/errors");
const { logger } = require("../utils/logger");

/**
 * Format date helper (e.g., "July 14, 2026")
 */
const formatDate = (date = new Date()) => {
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
};

/**
 * Get aggregated student dashboard metrics
 */
const getDashboardSummary = async (studentId, email) => {
  try {
    // 1. Count active applications (status not in: hired, rejected, offered)
    const appSnap = await db.collection("applications")
      .where("studentId", "==", studentId)
      .get();
    
    const activeApps = appSnap.docs.filter(doc => {
      const status = doc.data().status;
      return !["hired", "rejected", "offered"].includes(status);
    }).length;

    // 2. Count pending invitations
    const inviteSnap = await db.collection("invitations")
      .where("studentEmail", "==", email)
      .where("status", "==", "pending")
      .count()
      .get();
    const pendingInvites = inviteSnap.data().count;

    // 3. Count open positions (active & public)
    const jobsSnap = await db.collection("recruitments")
      .where("status", "==", "active")
      .get();
    const openJobs = jobsSnap.docs.filter(doc => {
      const vis = doc.data().visibility;
      return ["public", "public_code"].includes(vis);
    }).length;

    // 4. Count documents uploaded
    const docSnap = await db.collection("documents")
      .where("studentId", "==", studentId)
      .count()
      .get();
    const docCount = docSnap.data().count;

    return {
      activeRecruitments: activeApps,
      pendingInvitations: pendingInvites,
      openPositions: openJobs,
      documentsUploaded: docCount
    };
  } catch (err) {
    logger.error(`[StudentService] Dashboard summary failed: ${err.message}`);
    return {
      activeRecruitments: 0,
      pendingInvitations: 0,
      openPositions: 0,
      documentsUploaded: 0
    };
  }
};

/**
 * Get active open positions candidate has not yet applied to
 */
const getOpenRecruitments = async (studentId) => {
  // 1. Fetch active recruitments
  const jobsSnap = await db.collection("recruitments")
    .where("status", "==", "active")
    .get();
  
  let jobs = jobsSnap.docs
    .map(doc => ({ id: doc.id, ...doc.data() }))
    .filter(j => ["public", "public_code"].includes(j.visibility));

  // 2. Fetch student's existing applications
  const appSnap = await db.collection("applications")
    .where("studentId", "==", studentId)
    .get();
  
  const appliedIds = new Set(appSnap.docs.map(doc => doc.data().recruitmentId));

  // 3. Filter out applied jobs
  return jobs.filter(j => !appliedIds.has(j.id));
};

/**
 * Get candidate applications
 */
const getApplications = async (studentId) => {
  const appSnap = await db.collection("applications")
    .where("studentId", "==", studentId)
    .get();
  
  const apps = appSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

  for (const app of apps) {
    const assessSnap = await db.collection("assessments")
      .where("recruitmentId", "==", app.recruitmentId)
      .get();
      
    assessSnap.docs.forEach(doc => {
      const assess = doc.data();
      if (assess.archived !== true && assess.visibleResults === true) {
        if (assess.round === "round1") {
          app.mcqShared = true;
        } else if (assess.round === "round2") {
          app.codingShared = true;
        }
      }
    });
  }
  
  return apps;
};

/**
 * Get single application by ID
 */
const getApplicationById = async (appId, studentId) => {
  const doc = await db.collection("applications").doc(appId).get();
  if (!doc.exists) throw new NotFoundError("Application");
  const data = doc.data();
  if (data.studentId !== studentId) throw new ForbiddenError("Access denied");
  
  const app = { id: doc.id, ...data };
  
  const assessSnap = await db.collection("assessments")
    .where("recruitmentId", "==", app.recruitmentId)
    .get();
    
  assessSnap.docs.forEach(doc => {
    const assess = doc.data();
    if (assess.archived !== true && assess.visibleResults === true) {
      if (assess.round === "round1") {
        app.mcqShared = true;
      } else if (assess.round === "round2") {
        app.codingShared = true;
      }
    }
  });

  return app;
};

/**
 * Submit job application
 */
const applyToRecruitment = async (studentId, recruitmentId, coverNote = "", resumeId = null) => {
  const recruitRef = db.collection("recruitments").doc(recruitmentId);
  const recruitDoc = await recruitRef.get();
  if (!recruitDoc.exists) throw new NotFoundError("Recruitment");
  
  const recruitData = recruitDoc.data();
  if (recruitData.status !== "active") {
    throw new ConflictError("Recruitment drive is no longer active");
  }

  // Check duplicate applications
  const existingApp = await db.collection("applications")
    .where("studentId", "==", studentId)
    .where("recruitmentId", "==", recruitmentId)
    .get();

  if (!existingApp.empty) {
    throw new ConflictError("You have already applied to this position");
  }

  // Fetch student profile
  const studentDoc = await db.collection("users").doc(studentId).get();
  if (!studentDoc.exists) throw new NotFoundError("Student profile");
  const studentData = studentDoc.data();

  // Validate and attach resume document if provided
  let resumeName = "";
  if (resumeId) {
    const resumeDoc = await db.collection("documents").doc(resumeId).get();
    if (!resumeDoc.exists) {
      throw new NotFoundError("Selected resume document not found");
    }
    const resumeData = resumeDoc.data();
    if (resumeData.studentId !== studentId) {
      throw new ForbiddenError("Selected resume does not belong to you");
    }
    resumeName = resumeData.name || "Resume";
  }

  // Create application document
  const appId = db.collection("applications").doc().id;
  const newApp = {
    id: appId,
    recruitmentId,
    studentId,
    studentName: studentData.displayName || `${studentData.firstName} ${studentData.lastName}`.trim(),
    studentEmail: studentData.email,
    companyName: recruitData.companyName || recruitData.company || "Company",
    role: recruitData.title,
    location: recruitData.location,
    salary: recruitData.salary || `${recruitData.salaryMin || ""}-${recruitData.salaryMax || ""}`,
    status: "applied",
    stageLabel: "Resume Screening",
    coverNote,
    resumeId: resumeId || null,
    resumeName: resumeName || null,
    submittedDate: formatDate(),
    timeline: [
      {
        label: "Application Submitted",
        desc: "Your application profile has been submitted successfully.",
        status: "completed",
        date: formatDate()
      },
      {
        label: "Round 1: MCQ Aptitude Assessment",
        desc: "Core capabilities exam consisting of React and System metrics.",
        status: "active",
        actionText: "Enter MCQ Assessment",
        actionPath: "/student/mcq-test"
      },
      {
        label: "Round 2: Technical Coding Evaluation",
        desc: "Solve advanced algorithmic challenges on the built-in compiler platform.",
        status: "locked"
      },
      {
        label: "Round 3: Live System Architecture Alignment",
        desc: "One-on-one live technical alignment.",
        status: "locked"
      },
      {
        label: "Offer Decision",
        desc: "Final evaluation of candidate portfolio signals.",
        status: "locked"
      }
    ],
    recruiterNotes: [],
    documents: resumeId ? [{ id: resumeId, name: resumeName, type: "resume" }] : [],
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  };

  await db.runTransaction(async (transaction) => {
    // Write application
    transaction.set(db.collection("applications").doc(appId), newApp);
    // Increment applicant count
    transaction.update(recruitRef, {
      applicants: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp()
    });
  });

  // Send application confirmation email via SMTP
  try {
    const emailService = require("./email.service");
    await emailService.sendMail(
      newApp.studentEmail,
      `Application Received – ${newApp.role} at ${newApp.companyName}`,
      `<h3>Dear ${newApp.studentName},</h3>
      <p>Thank you for applying to the <strong>${newApp.role}</strong> position at <strong>${newApp.companyName}</strong>!</p>
      <p>Your application is now under <strong>Resume Screening</strong>. Once the recruitment team reviews your profile, they will schedule your assessment round. You can monitor progress directly from your dashboard.</p>
      <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/student-login">Log in to Student Command Center</a></p>
      <p>Best of luck,<br/>The Talent Acquisition Team</p>`
    );
  } catch (err) {
    logger.warn(`[StudentService] Failed to send confirmation email: ${err.message}`);
  }

  return newApp;
};

/**
 * Fetch candidate invitations
 */
const getInvitations = async (email) => {
  const inviteSnap = await db.collection("invitations")
    .where("studentEmail", "==", email)
    .get();
  return inviteSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Accept or decline recruitment invitation
 */
const respondToInvitation = async (inviteId, studentId, email, status, reason = "") => {
  const inviteRef = db.collection("invitations").doc(inviteId);
  const inviteDoc = await inviteRef.get();
  if (!inviteDoc.exists) throw new NotFoundError("Invitation");

  const inviteData = inviteDoc.data();
  if (inviteData.studentEmail !== email) {
    throw new ForbiddenError("This invitation belongs to a different email address");
  }

  if (inviteData.status !== "pending") {
    throw new ConflictError("Invitation has already been processed");
  }

  if (status === "accepted") {
    // Start transactional accept + apply
    await db.runTransaction(async (transaction) => {
      transaction.update(inviteRef, {
        status: "accepted",
        updatedAt: FieldValue.serverTimestamp()
      });
    });

    // Create the application
    return await applyToRecruitment(studentId, inviteData.recruitmentId, "Accepted via invitation code");
  } else {
    await inviteRef.update({
      status: "declined",
      declineReason: reason,
      updatedAt: FieldValue.serverTimestamp()
    });
    return { id: inviteId, status: "declined" };
  }
};

/**
 * Fetch uploaded candidate documents
 */
const getDocuments = async (studentId) => {
  const docsSnap = await db.collection("documents")
    .where("studentId", "==", studentId)
    .get();
  return docsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

/**
 * Upload document metadata record
 */
const createDocument = async (studentId, name, size, fileData = null) => {
  const docId = db.collection("documents").doc().id;
  
  let studentName = "Student";
  let studentEmail = "student@elevate.io";
  try {
    const studentDoc = await db.collection("users").doc(studentId).get();
    if (studentDoc.exists) {
      const data = studentDoc.data();
      studentName = data.displayName || `${data.firstName || ""} ${data.lastName || ""}`.trim() || "Student";
      studentEmail = data.email || "student@elevate.io";
    }
  } catch (err) {}

  const newDoc = {
    id: docId,
    studentId,
    name,
    size,
    pdfData: fileData || null,
    resumeText: `RESUME PROFILE

NAME: ${studentName}
EMAIL: ${studentEmail}

EDUCATION:
- B.S. in Computer Science & Engineering
  GPA: 3.82 / 4.00

TECHNICAL SKILLS:
- Languages: JavaScript (ES6+), Python, Java, C++, HTML5, CSS3, SQL
- Frameworks & libraries: React, Node.js, Express, Next.js, Redux, TailwindCSS
- Databases & tools: MongoDB, PostgreSQL, Firebase, Git, Docker, AWS

PROFESSIONAL EXPERIENCE:
1. Software Engineering Intern | Elevate Corp
   - Designed and built scalable React frontend components and RESTful Node.js backend endpoints.
   - Optimized database query execution times by 24% using efficient SQL indexing techniques.
   - Built a customizable web compiler sandbox using Docker containers and child processes.

2. Fullstack Developer | OpenSource Community
   - Collaborated with 5 developers to create a responsive, dark-mode dashboard for coding assessments.
   - Managed state distribution using React Context and custom hooks.

PROJECTS:
- Algorithmic Code Evaluator: Built a secure sandbox compiler runner in Node.js executing multiple testcases.
- AI Interview Simulator: Integrated real-time video peer links with automated prompt questions.

CERTIFICATIONS:
- Certified AWS Cloud Practitioner
- Advanced Javascript Concepts - Udemy`,
    uploadedAt: formatDate(),
    createdAt: FieldValue.serverTimestamp()
  };
  await db.collection("documents").doc(docId).set(newDoc);
  return newDoc;
};

/**
 * Delete document metadata record
 */
const deleteDocument = async (docId, studentId) => {
  const docRef = db.collection("documents").doc(docId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Document");
  if (doc.data().studentId !== studentId) throw new ForbiddenError("Access denied");

  await docRef.delete();
};

/**
 * Fetch student notifications
 */
const getNotifications = async (studentId) => {
  // 1. Fetch personal notifications
  const personalSnap = await db.collection("notifications")
    .where("targetStudentId", "==", studentId)
    .get();

  // 2. Fetch broadcast/general student/all notifications
  const broadSnap = await db.collection("notifications")
    .where("targetRole", "in", ["student", "all"])
    .get();

  // Combine and deduplicate
  const map = new Map();

  personalSnap.docs.forEach(doc => {
    map.set(doc.id, { id: doc.id, ...doc.data() });
  });

  broadSnap.docs.forEach(doc => {
    const data = doc.data();
    // Only include if it is a general broadcast (no targetStudentId defined, or targetStudentId matches)
    if (!data.targetStudentId || data.targetStudentId === studentId) {
      map.set(doc.id, { id: doc.id, ...data });
    }
  });

  let list = Array.from(map.values()).map(data => {
    let time = "some time ago";
    let rawTime = 0;
    if (data.createdAt) {
      const dt = data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
      rawTime = dt.getTime();
      const diffMs = Date.now() - dt.getTime();
      const diffHr = Math.floor(diffMs / (1000 * 60 * 60));
      time = diffHr < 1 ? "Just now" : diffHr === 1 ? "1 hour ago" : `${diffHr} hours ago`;
      if (diffHr >= 24) {
        time = `${Math.floor(diffHr / 24)} days ago`;
      }
    }
    return {
      id: data.id,
      category: data.category || "system",
      title: data.title,
      message: data.message,
      time,
      rawTime,
      read: data.read ?? false
    };
  });

  // Sort descending by rawTime (newest first, "new notifications to up")
  list.sort((a, b) => b.rawTime - a.rawTime);

  return list;
};

const submitMCQTest = async (appId, studentId) => {
  const docRef = db.collection("applications").doc(appId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Application");
  const data = doc.data();
  if (data.studentId !== studentId) throw new ForbiddenError("Access denied");

  const timeline = data.timeline || [];
  if (timeline[1]) {
    timeline[1].status = "completed";
    delete timeline[1].actionText;
    delete timeline[1].actionPath;
  }
  if (timeline[2]) {
    timeline[2].status = "active";
    timeline[2].actionText = "Solve Challenges";
    timeline[2].actionPath = "/student/code";
  }

  await docRef.update({
    status: "round2",
    stageLabel: "Technical Coding Evaluation",
    timeline,
    updatedAt: FieldValue.serverTimestamp()
  });

  return { id: appId, status: "round2" };
};

const submitCodingTest = async (appId, studentId) => {
  const docRef = db.collection("applications").doc(appId);
  const doc = await docRef.get();
  if (!doc.exists) throw new NotFoundError("Application");
  const data = doc.data();
  if (data.studentId !== studentId) throw new ForbiddenError("Access denied");

  const timeline = data.timeline || [];
  if (timeline[2]) {
    timeline[2].status = "completed";
    delete timeline[2].actionText;
    delete timeline[2].actionPath;
  }
  if (timeline[3]) {
    timeline[3].status = "active";
    timeline[3].actionText = "Join Interview";
    timeline[3].actionPath = "/student/interviews";
  }

  await docRef.update({
    status: "round3",
    stageLabel: "Live Interviews",
    timeline,
    updatedAt: FieldValue.serverTimestamp()
  });

  return { id: appId, status: "round3" };
};

module.exports = {
  getDashboardSummary,
  getOpenRecruitments,
  getApplications,
  getApplicationById,
  applyToRecruitment,
  getInvitations,
  respondToInvitation,
  getDocuments,
  createDocument,
  deleteDocument,
  getNotifications,
  submitMCQTest,
  submitCodingTest
};
