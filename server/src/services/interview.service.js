/**
 * Interview Service
 *
 * Manages Round 3 interview lifecycle:
 *  - Scheduling interviews with date/time/meeting link
 *  - HR evaluation form submission (ratings across dimensions)
 *  - Final hiring decision persistence
 *  - Student-facing interview schedule view
 */

const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ForbiddenError, ConflictError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const formatDate = (date = new Date()) =>
  date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

// ── Schedule an Interview ─────────────────────────────────────────

const scheduleInterview = async (recruitmentId, applicationId, companyName, config) => {
  // Verify recruitment ownership
  const jobDoc = await db.collection("recruitments").doc(recruitmentId).get();
  if (!jobDoc.exists) throw new NotFoundError("Recruitment");
  if (jobDoc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  // Verify application exists and belongs to this recruitment
  const appDoc = await db.collection("applications").doc(applicationId).get();
  if (!appDoc.exists) throw new NotFoundError("Application");
  if (appDoc.data().recruitmentId !== recruitmentId) throw new ForbiddenError("Application mismatch");

  // Check for existing schedule for this application
  const existing = await db.collection("interviews")
    .where("applicationId", "==", applicationId)
    .where("status", "in", ["scheduled", "rescheduled"])
    .get();

  if (!existing.empty) {
    // Update existing instead of creating new
    const ref = existing.docs[0].ref;
    await ref.update({
      scheduledAt: config.scheduledAt,
      meetingLink: `/student/meeting-room/${existing.docs[0].id}`,
      interviewerName: config.interviewerName || "Talent Team",
      interviewerEmail: config.interviewerEmail || "",
      platform: "In-App Video",
      notes: config.notes || "",
      status: "rescheduled",
      updatedAt: FieldValue.serverTimestamp(),
    });

    // Notify student
    await _notifyInterviewScheduled(appDoc.data().studentId, applicationId, config, appDoc.data());
    return { id: existing.docs[0].id, status: "rescheduled" };
  }

  const id = db.collection("interviews").doc().id;
  const interview = {
    id,
    recruitmentId,
    applicationId,
    companyName,
    studentId: appDoc.data().studentId,
    studentName: appDoc.data().studentName,
    studentEmail: appDoc.data().studentEmail,
    role: appDoc.data().role,
    scheduledAt: config.scheduledAt,           // ISO string
    durationMinutes: config.durationMinutes || 60,
    meetingLink: `/student/meeting-room/${id}`,
    interviewerName: config.interviewerName || "Talent Team",
    interviewerEmail: config.interviewerEmail || "",
    platform: "In-App Video",
    notes: config.notes || "",
    status: "scheduled",                         // scheduled → completed → cancelled
    evaluation: null,
    finalDecision: null,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await db.collection("interviews").doc(id).set(interview);

  // Advance application to round3
  await db.collection("applications").doc(applicationId).update({
    status: "round3",
    stageLabel: "Live Interview",
    interviewScheduledAt: config.scheduledAt,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Notify student
  await _notifyInterviewScheduled(appDoc.data().studentId, applicationId, config, appDoc.data());

  logger.info(`[InterviewService] Scheduled interview ${id} for application ${applicationId}`);
  return interview;
};

// ── Bulk Schedule ─────────────────────────────────────────────────

const bulkScheduleInterviews = async (recruitmentId, companyName, applicationIds, config) => {
  const results = [];
  for (const applicationId of applicationIds) {
    try {
      const result = await scheduleInterview(recruitmentId, applicationId, companyName, config);
      results.push({ applicationId, success: true, interviewId: result.id });
    } catch (err) {
      results.push({ applicationId, success: false, error: err.message });
    }
  }
  return results;
};

// ── List Interviews ───────────────────────────────────────────────

const getInterviewsByRecruitment = async (recruitmentId, companyName) => {
  const jobDoc = await db.collection("recruitments").doc(recruitmentId).get();
  if (!jobDoc.exists) throw new NotFoundError("Recruitment");
  if (jobDoc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  const snap = await db.collection("interviews")
    .where("recruitmentId", "==", recruitmentId)
    .get();

  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

const getAllInterviewsByCompany = async (companyName) => {
  const snap = await db.collection("interviews")
    .where("companyName", "==", companyName)
    .get();

  const interviews = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  interviews.sort((a, b) => {
    const tA = a.scheduledAt ? new Date(a.scheduledAt).getTime() : 0;
    const tB = b.scheduledAt ? new Date(b.scheduledAt).getTime() : 0;
    return tB - tA;
  });
  return interviews;
};

// ── HR Evaluation ─────────────────────────────────────────────────

const submitEvaluation = async (interviewId, companyName, evaluation) => {
  const ref = db.collection("interviews").doc(interviewId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Interview");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  // evaluation: { communication: 1-5, technical: 1-5, problemSolving: 1-5,
  //              confidence: 1-5, leadership: 1-5, overall: 1-5,
  //              recommendation: "strong_hire"|"hire"|"maybe"|"no_hire",
  //              notes: string }

  const overallScore = Math.round(
    ((evaluation.communication || 3) +
     (evaluation.technical || 3) +
     (evaluation.problemSolving || 3) +
     (evaluation.confidence || 3) +
     (evaluation.leadership || 3) +
     (evaluation.overall || 3)) / 6 * 20 // 1-5 scale → /30 * 100
  );

  await ref.update({
    evaluation: {
      ...evaluation,
      overallScore,
      submittedAt: new Date().toISOString(),
    },
    status: "evaluated",
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Persist interview score to application and automatically mark as shared/visible
  await db.collection("applications").doc(doc.data().applicationId).update({
    interviewScore: overallScore,
    interviewEvaluation: evaluation,
    interviewShared: true,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: interviewId, evaluation, overallScore };
};

// ── Final Decision ────────────────────────────────────────────────

const finalizeDecision = async (interviewId, companyName, decision, offerDetails) => {
  // decision: "selected" | "rejected" | "waitlist"
  const ref = db.collection("interviews").doc(interviewId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Interview");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({
    finalDecision: decision,
    status: "completed",
    updatedAt: FieldValue.serverTimestamp(),
  });

  const newStatus = decision === "selected" ? "offered" : decision === "rejected" ? "rejected" : "round3";
  const appRef = db.collection("applications").doc(doc.data().applicationId);
  const appDoc = await appRef.get();
  let updatedTimeline = [];
  if (appDoc.exists) {
    const appData = appDoc.data();
    updatedTimeline = (appData.timeline || []).map(step => {
      const s = step.label.toLowerCase();
      if (decision === "selected") {
        if (s.includes("offer")) {
          return { ...step, status: "active", date: formatDate(), actionText: "View Offer Letter", actionPath: "/student/offer" };
        }
        if (step.status === "active") {
          return { ...step, status: "completed", date: formatDate(), actionText: null, actionPath: null };
        }
      } else if (decision === "rejected") {
        if (step.status === "active") {
          return { ...step, status: "locked", actionText: null, actionPath: null };
        }
      }
      return step;
    });
    if (decision === "rejected") {
      updatedTimeline.push({
        label: "Rejected",
        desc: "Application was not selected to advance further.",
        status: "completed",
        date: formatDate()
      });
    }
  }

  await appRef.update({
    status: newStatus,
    stageLabel: decision === "selected" ? "Offer Pending" : decision === "rejected" ? "Rejected" : "Round 3",
    finalDecision: decision,
    interviewShared: true,
    timeline: updatedTimeline,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Notify student
  if (decision === "selected") {
    await _notifyFinalDecision(doc.data().studentId, "selected", doc.data().role, doc.data().companyName);
  }

  return { id: interviewId, decision, applicationStatus: newStatus };
};

// ── Student View ──────────────────────────────────────────────────

const getStudentInterviews = async (studentId) => {
  const snap = await db.collection("interviews")
    .where("studentId", "==", studentId)
    .get();

  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      recruitmentId: data.recruitmentId,
      applicationId: data.applicationId,
      role: data.role,
      companyName: data.companyName,
      scheduledAt: data.scheduledAt,
      durationMinutes: data.durationMinutes,
      meetingLink: data.meetingLink,
      interviewerName: data.interviewerName,
      platform: data.platform,
      status: data.status,
      // Only expose evaluation if HR has published results
      score: data.evaluation?.overallScore || null,
    };
  });
};

// ── Private Helpers ───────────────────────────────────────────────

async function _notifyInterviewScheduled(studentId, applicationId, config, appData) {
  try {
    const notifId = db.collection("notifications").doc().id;
    const scheduledDate = config.scheduledAt
      ? new Date(config.scheduledAt).toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" })
      : "TBD";

    await db.collection("notifications").doc(notifId).set({
      id: notifId,
      targetRole: "student",
      targetStudentId: studentId,
      applicationId,
      title: `Interview Scheduled – ${appData.role}`,
      message: `Your Round 3 interview for ${appData.role} at ${appData.companyName} is scheduled for ${scheduledDate}. Meeting link: ${config.meetingLink || "To be shared"}`,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });

    // Send SMTP email notification
    const emailService = require("./email.service");
    await emailService.sendMail(
      appData.studentEmail,
      `Interview Scheduled – ${appData.role} at ${appData.companyName}`,
      `<h3>Dear ${appData.studentName},</h3>
      <p>Your Round 3 interview for the <strong>${appData.role}</strong> position has been scheduled.</p>
      <p><strong>Interview Details:</strong></p>
      <ul>
        <li>Company: <strong>${appData.companyName}</strong></li>
        <li>Date & Time: <strong>${scheduledDate}</strong></li>
        <li>Interviewer: <strong>${config.interviewerName || "Technical Lead"}</strong></li>
        <li>Platform: <strong>${config.platform || "Video Call"}</strong></li>
        <li>Meeting Link: <strong><a href="${config.meetingLink || "#"}">${config.meetingLink || "To be shared"}</a></strong></li>
      </ul>
      ${config.notes ? `<p><strong>Interviewer Notes:</strong> ${config.notes}</p>` : ""}
      <p>Please log in to your candidate portal to join the interview call workspace.</p>
      <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/student-login">Open Student Portal Dashboard</a></p>
      <p>Best of luck,<br/>The Talent Acquisition Team</p>`
    );
  } catch (err) {
    logger.warn(`[InterviewService] Notification failed: ${err.message}`);
  }
}

async function _notifyFinalDecision(studentId, decision, role, companyName) {
  try {
    const notifId = db.collection("notifications").doc().id;
    await db.collection("notifications").doc(notifId).set({
      id: notifId,
      targetRole: "student",
      targetStudentId: studentId,
      title: decision === "selected" ? `🎉 Congratulations! Offer Incoming – ${role}` : `Update on Your Application – ${role}`,
      message: decision === "selected"
        ? `You have been selected for the ${role} role at ${companyName}! An offer letter will be shared shortly.`
        : `Thank you for participating in the interview for ${role} at ${companyName}. We will keep you updated.`,
      read: false,
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (err) {
    logger.warn(`[InterviewService] Final decision notification failed: ${err.message}`);
  }
}

module.exports = {
  scheduleInterview,
  bulkScheduleInterviews,
  getInterviewsByRecruitment,
  getAllInterviewsByCompany,
  submitEvaluation,
  finalizeDecision,
  getStudentInterviews,
};
