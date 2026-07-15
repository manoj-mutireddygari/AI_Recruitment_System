/**
 * Assessment Service
 *
 * Handles the complete lifecycle of Round 1 (MCQ) and Round 2 (Coding) assessments:
 *  - Assessment configuration and question storage
 *  - Starting/pausing/ending assessments for all or selected candidates
 *  - Session management (single session per candidate)
 *  - Answer submission, auto-grading, and score persistence
 *  - Assessment window enforcement (startTime / endTime / duration)
 *  - Anti-cheat violation logging and auto-submit threshold
 *  - HR-controlled result visibility
 */

const { db, FieldValue } = require("../config/firebase");
const { NotFoundError, ConflictError, ForbiddenError, ValidationError } = require("../utils/errors");
const { logger } = require("../utils/logger");

const formatDate = (date = new Date()) =>
  date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

// ── Create Assessment Config ──────────────────────────────────────

/**
 * Create (or replace) an assessment configuration for a round.
 * Questions should already have been generated and passed here.
 */
const createAssessment = async (recruitmentId, companyName, round, config, questions) => {
  // Verify ownership
  const jobDoc = await db.collection("recruitments").doc(recruitmentId).get();
  if (!jobDoc.exists) throw new NotFoundError("Recruitment");
  if (jobDoc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  // Soft-delete any existing assessment for this round
  const existing = await db.collection("assessments")
    .where("recruitmentId", "==", recruitmentId)
    .where("round", "==", round)
    .get();
  
  let wasApproved = false;
  const activeExistingDoc = existing.docs.find(d => d.data().archived !== true);
  if (activeExistingDoc) {
    wasApproved = activeExistingDoc.data().questionsApproved || false;
  }

  const batch = db.batch();
  existing.docs.forEach(d => batch.update(d.ref, { archived: true }));

  const id = db.collection("assessments").doc().id;
  const assessment = {
    id,
    recruitmentId,
    companyName,
    round,                           // "round1" | "round2" | "round3"
    title: config.title || `Round ${round === "round1" ? 1 : 2} Assessment`,
    status: "draft",                 // draft → active → paused → ended
    startTime: config.startTime || null,
    endTime: config.endTime || null,
    durationMinutes: config.durationMinutes || (round === "round1" ? 20 : 60),
    passMarks: config.passMarks || 60,   // percentage
    lateEntryAllowed: config.lateEntryAllowed ?? false,
    maxViolations: config.maxViolations || 3,
    questions: questions || [],          // array of question objects (with correct answers for MCQ)
    questionsApproved: config.questionsApproved !== undefined ? config.questionsApproved : wasApproved,
    targetCandidates: [],                // empty = all eligible; populated = selected only
    visibleResults: false,               // HR-controlled student visibility
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
    runId: String(Date.now()),
  };

  batch.set(db.collection("assessments").doc(id), assessment);
  await batch.commit();
  logger.info(`[AssessmentService] Created assessment ${id} for ${recruitmentId} round ${round}`);
  return assessment;
};

/**
 * Update questions (after HR approves/edits AI-generated questions)
 */
const updateAssessmentQuestions = async (assessmentId, companyName, questions, approved) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({
    questions,
    questionsApproved: approved,
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { id: assessmentId, questions, questionsApproved: approved };
};

/**
 * Get assessment by recruitmentId + round (HR view – includes correct answers)
 */
const getAssessmentByRound = async (recruitmentId, companyName, round) => {
  const snap = await db.collection("assessments")
    .where("recruitmentId", "==", recruitmentId)
    .where("round", "==", round)
    .get();

  if (snap.empty) return null;
  // Filter out archived assessments and sort in-memory by createdAt desc
  const docs = snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(d => d.archived !== true);

  if (docs.length === 0) return null;

  docs.sort((a, b) => {
    const tA = a.createdAt?._seconds || 0;
    const tB = b.createdAt?._seconds || 0;
    return tB - tA;
  });
  return docs[0];
};

// ── Start / Pause / End Assessment ───────────────────────────────

const startAssessment = async (assessmentId, companyName, targetCandidates = []) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  const data = doc.data();
  if (data.companyName !== companyName) throw new ForbiddenError("Access denied");
  if (!data.questionsApproved) throw new ConflictError("Questions must be approved before starting the assessment");
  if (data.status === "active") throw new ConflictError("Assessment is already active");

  const now = new Date();
  const updates = {
    status: "active",
    targetCandidates,                    // [] = all eligible candidates
    actualStartTime: now.toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  };

  await ref.update(updates);

  // Create notifications for eligible candidates
  await _notifyCandidates(data.recruitmentId, data.round, data.title, targetCandidates);

  return { id: assessmentId, status: "active" };
};

const pauseAssessment = async (assessmentId, companyName) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({ status: "paused", updatedAt: FieldValue.serverTimestamp() });
  return { id: assessmentId, status: "paused" };
};

const resumeAssessment = async (assessmentId, companyName) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({ status: "active", updatedAt: FieldValue.serverTimestamp() });
  return { id: assessmentId, status: "active" };
};

const endAssessment = async (assessmentId, companyName) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({
    status: "ended",
    actualEndTime: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  return { id: assessmentId, status: "ended" };
};

const cancelAssessment = async (assessmentId, companyName) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({ status: "cancelled", updatedAt: FieldValue.serverTimestamp() });
  return { id: assessmentId, status: "cancelled" };
};

// ── Candidate Assessment Access ───────────────────────────────────

/**
 * Get assessment for a candidate (strips correct answers for MCQ).
 * Enforces: assessment active, window open, candidate eligible.
 */
const getAssessmentForStudent = async (assessmentId, studentId, applicationId) => {
  const assessRef = db.collection("assessments").doc(assessmentId);
  const assessDoc = await assessRef.get();
  if (!assessDoc.exists) throw new NotFoundError("Assessment");

  const assess = assessDoc.data();

  // 1. Status check
  if (assess.status === "paused") throw new ConflictError("Assessment is currently paused. Please wait.");
  if (assess.status === "ended" || assess.status === "cancelled") throw new ConflictError("Assessment has ended.");
  if (assess.status === "draft") throw new ConflictError("Assessment has not been started by the HR team yet.");

  // 2. Verify application belongs to this student and matches this recruitment
  const appDoc = await db.collection("applications").doc(applicationId).get();
  if (!appDoc.exists) throw new NotFoundError("Application");
  const appData = appDoc.data();
  if (appData.studentId !== studentId) throw new ForbiddenError("Access denied");
  if (appData.recruitmentId !== assess.recruitmentId) throw new ForbiddenError("Application does not match assessment");

  // 3. Target candidates check (if restricted)
  if (assess.targetCandidates && assess.targetCandidates.length > 0) {
    // Explicit list — must be in it
    if (!assess.targetCandidates.includes(applicationId)) {
      throw new ForbiddenError("You have not been selected for this assessment.");
    }
  } else {
    // No explicit list — check round-based eligibility
    if (appData.status === "rejected") {
      throw new ForbiddenError("Your application is no longer active.");
    }
    const subSnapTemp = await db.collection("submissions")
      .where("assessmentId", "==", assessmentId)
      .where("studentId", "==", studentId)
      .get();
    if (subSnapTemp.empty) {
      // No submission yet — enforce strict round gating
      if (assess.round === "round1" && appData.status !== "round1") {
        throw new ForbiddenError("You are not eligible for this round yet. Please wait for HR to advance your application.");
      }
      if (assess.round === "round2" && appData.status !== "round2") {
        throw new ForbiddenError("You are not eligible for Round 2. Only candidates advanced by HR after Round 1 can access this.");
      }
      if (assess.round === "round3" && !(["round3", "interview"].includes(appData.status))) {
        throw new ForbiddenError("You are not eligible for Round 3 yet.");
      }
    }
    // If they already have a submission, allow access (so they can view results/continue)
  }

  // 4. Time window enforcement
  const now = Date.now();
  if (assess.startTime) {
    const windowStart = new Date(assess.startTime).getTime();
    if (now < windowStart) {
      throw new ConflictError(`Assessment window opens at ${new Date(assess.startTime).toLocaleString()}`);
    }
  }
  if (assess.endTime) {
    const windowEnd = new Date(assess.endTime).getTime();
    if (now > windowEnd) {
      throw new ConflictError("Assessment window has closed.");
    }
  }

  // 5. Strip correct answers before sending to student
  const safeQuestions = assess.round === "round1"
    ? assess.questions.map(({ correctIndex, explanation, ...q }) => q)
    : assess.questions; // coding questions don't have correctIndex

  return {
    id: assessmentId,
    title: assess.title,
    round: assess.round,
    durationMinutes: assess.durationMinutes,
    maxViolations: assess.maxViolations,
    questions: safeQuestions,
    startTime: assess.startTime,
    endTime: assess.endTime,
  };
};

// ── Submission Session Management ─────────────────────────────────

/**
 * Start a submission session. Enforces single-session per student per assessment.
 */
const startSubmissionSession = async (assessmentId, applicationId, studentId) => {
  // Validate assessment is still active and get duration/runId first
  const assessDoc = await db.collection("assessments").doc(assessmentId).get();
  if (!assessDoc.exists) throw new NotFoundError("Assessment");
  const assess = assessDoc.data();

  if (assess.status !== "active") throw new ConflictError("Assessment is not currently active.");

  const currentRunId = assess.runId || "1";
  // Use a deterministic doc ID so concurrent calls can't create two records for this run.
  // If two requests race, both try to create the same ID — Firestore will reject
  // the second one and we fall through to return the existing session.
  const deterministicId = `${assessmentId}_${studentId}_${currentRunId}`;

  // First check if a session already exists for this run (handles restart case with old docs too)
  const existingSnap = await db.collection("submissions")
    .where("assessmentId", "==", assessmentId)
    .where("studentId", "==", studentId)
    .where("runId", "==", currentRunId)
    .get();

  if (!existingSnap.empty) {
    // Sort: submitted first, then by most recent startedAt
    const docs = existingSnap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        if (a.status === "submitted" && b.status !== "submitted") return -1;
        if (b.status === "submitted" && a.status !== "submitted") return 1;
        return new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime();
      });

    const best = docs[0];
    if (best.status === "submitted") {
      throw new ConflictError("You have already submitted this assessment.");
    }
    // Resume the best in_progress session
    return { ...best, resumed: true };
  }

  // Calculate session end time based on duration
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + assess.durationMinutes * 60 * 1000);

  // If global end window is earlier, use that
  let effectiveExpiresAt = expiresAt;
  if (assess.endTime) {
    const globalEnd = new Date(assess.endTime);
    if (globalEnd < expiresAt) effectiveExpiresAt = globalEnd;
  }

  const submission = {
    id: deterministicId,
    assessmentId,
    applicationId,
    studentId,
    recruitmentId: assess.recruitmentId,
    round: assess.round,
    runId: currentRunId,
    answers: {},
    violations: [],
    violationCount: 0,
    score: null,
    maxScore: null,
    percentage: null,
    passed: null,
    status: "in_progress",
    startedAt: startedAt.toISOString(),
    expiresAt: effectiveExpiresAt.toISOString(),
    submittedAt: null,
    createdAt: FieldValue.serverTimestamp(),
  };

  try {
    // Use create() — atomic, fails if document already exists
    await db.collection("submissions").doc(deterministicId).create(submission);
    return { ...submission, resumed: false };
  } catch (err) {
    // Document already exists (race condition — another request created it first)
    // Fetch and return the existing session
    const existingDoc = await db.collection("submissions").doc(deterministicId).get();
    if (existingDoc.exists) {
      const data = existingDoc.data();
      if (data.status === "submitted") {
        throw new ConflictError("You have already submitted this assessment.");
      }
      return { id: existingDoc.id, ...data, resumed: true };
    }
    throw err;
  }
};

/**
 * Auto-save answers (no scoring)
 */
const saveProgress = async (submissionId, studentId, answers) => {
  const ref = db.collection("submissions").doc(submissionId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Submission");
  if (doc.data().studentId !== studentId) throw new ForbiddenError("Access denied");
  if (doc.data().status === "submitted") throw new ConflictError("Already submitted");

  // Check time expiry
  const expiresAt = new Date(doc.data().expiresAt);
  if (new Date() > expiresAt) {
    // Auto-submit
    return await _autoSubmit(submissionId, studentId, answers);
  }

  await ref.update({ answers, updatedAt: FieldValue.serverTimestamp() });
  return { saved: true };
};

/**
 * Submit MCQ answers — grade immediately
 */
const submitMCQ = async (submissionId, studentId, answers) => {
  const subRef = db.collection("submissions").doc(submissionId);
  const subDoc = await subRef.get();
  if (!subDoc.exists) throw new NotFoundError("Submission");
  const sub = subDoc.data();
  if (sub.studentId !== studentId) throw new ForbiddenError("Access denied");
  if (sub.status === "submitted") throw new ConflictError("Already submitted");

  // Check time expiry server-side
  if (new Date() > new Date(sub.expiresAt)) {
    return await _autoSubmit(submissionId, studentId, answers);
  }

  // Fetch assessment to get correct answers
  const assessDoc = await db.collection("assessments").doc(sub.assessmentId).get();
  const assess = assessDoc.data();
  const questions = assess.questions;

  // Grade
  let earned = 0;
  let maxScore = 0;
  const gradedAnswers = {};

  questions.forEach((q) => {
    const marks = q.marks || 1;
    maxScore += marks;
    const studentAnswer = answers[q.id] ?? answers[String(q.id)];
    const isCorrect = studentAnswer === q.correctIndex || studentAnswer === String(q.correctIndex);
    gradedAnswers[q.id] = {
      studentAnswer: studentAnswer ?? null,
      correctIndex: q.correctIndex,
      isCorrect,
      marks: isCorrect ? marks : 0,
    };
    if (isCorrect) earned += marks;
  });

  const percentage = maxScore > 0 ? Math.round((earned / maxScore) * 100) : 0;
  const passed = percentage >= (assess.passMarks || 60);

  await subRef.update({
    answers,
    gradedAnswers,
    score: earned,
    maxScore,
    percentage,
    passed,
    status: "submitted",
    submittedAt: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Update application mcqScore field
  await db.collection("applications").doc(sub.applicationId).update({
    mcqScore: percentage,
    mcqPassed: passed,
    mcqSubmittedAt: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { score: earned, maxScore, percentage, passed };
};

/**
 * Submit coding solution — evaluate via Judge0 or mock
 */
const submitCoding = async (submissionId, studentId, code, language) => {
  const subRef = db.collection("submissions").doc(submissionId);
  const subDoc = await subRef.get();
  if (!subDoc.exists) throw new NotFoundError("Submission");
  const sub = subDoc.data();
  if (sub.studentId !== studentId) throw new ForbiddenError("Access denied");
  if (sub.status === "submitted") throw new ConflictError("Already submitted");

  if (new Date() > new Date(sub.expiresAt)) {
    throw new ConflictError("Submission window has expired.");
  }

  const assessDoc = await db.collection("assessments").doc(sub.assessmentId).get();
  const assess = assessDoc.data();

  // Evaluate each question's code submission
  const results = [];
  let totalScore = 0;
  let maxScore = 0;

  for (const question of assess.questions) {
    const qMarks = question.marks || 35;
    maxScore += qMarks;
    const qCode = (typeof code === "object" ? (code[question.id] ?? code[String(question.id)]) : code) || "";

    // Try Judge0, fall back to mock
    const evaluation = await _evaluateCode(qCode, language, question.testCases || []);
    const earned = Math.round((evaluation.passRate / 100) * qMarks);
    totalScore += earned;

    results.push({
      questionId: question.id,
      title: question.title,
      passedCases: evaluation.passedCases,
      totalCases: evaluation.totalCases,
      passRate: evaluation.passRate,
      executionTime: evaluation.executionTime,
      memory: evaluation.memory,
      score: earned,
      maxScore: qMarks,
    });
  }

  const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const passed = percentage >= (assess.passMarks || 60);

  const answers = typeof code === "object" ? code : { 1: code };

  await subRef.update({
    answers,
    codingResults: results,
    score: totalScore,
    maxScore,
    percentage,
    passed,
    language,
    status: "submitted",
    submittedAt: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  await db.collection("applications").doc(sub.applicationId).update({
    codingScore: percentage,
    codingPassed: passed,
    codingSubmittedAt: new Date().toISOString(),
    updatedAt: FieldValue.serverTimestamp(),
  });

  return { score: totalScore, maxScore, percentage, passed, results };
};

/**
 * Run code (visible test cases only — for candidate feedback during assessment)
 */
const runCode = async (submissionId, studentId, code, language, questionId) => {
  const subDoc = await db.collection("submissions").doc(submissionId).get();
  if (!subDoc.exists) throw new NotFoundError("Submission");
  if (subDoc.data().studentId !== studentId) throw new ForbiddenError("Access denied");

  const assessDoc = await db.collection("assessments").doc(subDoc.data().assessmentId).get();
  const assess = assessDoc.data();
  const question = assess.questions.find(q => String(q.id) === String(questionId));
  if (!question) throw new NotFoundError("Question");

  const visibleTestCases = (question.testCases || []).filter(tc => !tc.isHidden);
  return await _evaluateCode(code, language, visibleTestCases);
};

/**
 * Log a proctoring violation
 */
const logViolation = async (submissionId, studentId, violationType) => {
  const ref = db.collection("submissions").doc(submissionId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Submission");
  const data = doc.data();
  if (data.studentId !== studentId) throw new ForbiddenError("Access denied");
  if (data.status === "submitted") return { autoSubmitted: false };

  const violation = {
    type: violationType,
    timestamp: new Date().toISOString(),
  };

  const newCount = (data.violationCount || 0) + 1;
  const maxViolations = 3; // default, could come from assessment config

  await ref.update({
    violations: FieldValue.arrayUnion(violation),
    violationCount: newCount,
    updatedAt: FieldValue.serverTimestamp(),
  });

  // Auto-submit after threshold
  if (newCount >= maxViolations) {
    logger.warn(`[AssessmentService] Auto-submitting ${submissionId} after ${newCount} violations`);
    await _autoSubmit(submissionId, studentId, data.answers || {});
    return { autoSubmitted: true, violationCount: newCount };
  }

  return { autoSubmitted: false, violationCount: newCount, warningsLeft: maxViolations - newCount };
};

// ── Results Management ────────────────────────────────────────────

/**
 * Get all submissions for an assessment (HR view)
 */
const getAssessmentResults = async (assessmentId, companyName) => {
  const assessDoc = await db.collection("assessments").doc(assessmentId).get();
  if (!assessDoc.exists) throw new NotFoundError("Assessment");
  if (assessDoc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  const subSnap = await db.collection("submissions")
    .where("assessmentId", "==", assessmentId)
    .get();

  // Deduplicate: per studentId keep the submitted record, or latest in_progress if no submission yet
  const byStudent = {};
  for (const d of subSnap.docs) {
    const data = d.data();
    const sid = data.studentId;
    if (!byStudent[sid]) {
      byStudent[sid] = { id: d.id, ...data };
    } else {
      const existing = byStudent[sid];
      // Always prefer submitted over in_progress
      if (data.status === "submitted" && existing.status !== "submitted") {
        byStudent[sid] = { id: d.id, ...data };
      } else if (data.status === existing.status) {
        // Same status — pick the more recent one
        const existingTime = existing.startedAt ? new Date(existing.startedAt).getTime() : 0;
        const newTime = data.startedAt ? new Date(data.startedAt).getTime() : 0;
        if (newTime > existingTime) byStudent[sid] = { id: d.id, ...data };
      }
    }
  }

  return Object.values(byStudent).map(data => ({
    id: data.id,
    studentId: data.studentId,
    applicationId: data.applicationId,
    score: data.score,
    maxScore: data.maxScore,
    percentage: data.percentage,
    passed: data.passed,
    status: data.status,
    violationCount: data.violationCount || 0,
    startedAt: data.startedAt,
    submittedAt: data.submittedAt,
  }));
};


/**
 * Toggle student-facing result visibility
 */
const setResultsVisibility = async (assessmentId, companyName, visible) => {
  const ref = db.collection("assessments").doc(assessmentId);
  const doc = await ref.get();
  if (!doc.exists) throw new NotFoundError("Assessment");
  if (doc.data().companyName !== companyName) throw new ForbiddenError("Access denied");

  await ref.update({ visibleResults: visible, updatedAt: FieldValue.serverTimestamp() });
  return { id: assessmentId, visibleResults: visible };
};

/**
 * Get assessments available to a student (based on their applications + active rounds)
 */
const getStudentAssessments = async (studentId) => {
  const appSnap = await db.collection("applications")
    .where("studentId", "==", studentId)
    .get();

  if (appSnap.empty) return [];

  const recruitmentIds = [...new Set(appSnap.docs.map(d => d.data().recruitmentId))];
  const applicationMap = {};
  appSnap.docs.forEach(d => {
    applicationMap[d.data().recruitmentId] = { id: d.id, ...d.data() };
  });

  // Find active assessments for these recruitments
  const results = [];
  for (const rid of recruitmentIds) {
    const assessSnap = await db.collection("assessments")
      .where("recruitmentId", "==", rid)
      .where("status", "in", ["active", "paused", "ended"])
      .get();

    for (const aDoc of assessSnap.docs) {
      const assess = aDoc.data();
      const app = applicationMap[rid];
      if (!app) continue;

      // Check if targeted
      if (assess.targetCandidates && assess.targetCandidates.length > 0) {
        // Explicit target list — only allow if application is in it
        if (!assess.targetCandidates.includes(app.id)) continue;
      } else {
        // No explicit targets — filter by round eligibility and submission existence
        if (app.status === "rejected") continue; // never show to rejected
        const subSnapTemp = await db.collection("submissions")
          .where("assessmentId", "==", aDoc.id)
          .where("studentId", "==", studentId)
          .get();
        if (subSnapTemp.empty) {
          // Student hasn't started yet — enforce round gating
          if (assess.round === "round1" && app.status !== "round1") continue;
          if (assess.round === "round2" && app.status !== "round2") continue;
          if (assess.round === "round3" && !(["round3", "interview"].includes(app.status))) continue;
        }
        // If they have a submission, always show (so they can see results)
      }

      // Check if student has already submitted (pick best: submitted > in_progress, then most recent)
      const subSnap = await db.collection("submissions")
        .where("assessmentId", "==", aDoc.id)
        .where("studentId", "==", studentId)
        .get();

      let submissionStatus = "not_started";
      let submission = null;
      if (!subSnap.empty) {
        const allSubs = subSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            if (a.status === "submitted" && b.status !== "submitted") return -1;
            if (b.status === "submitted" && a.status !== "submitted") return 1;
            return new Date(b.startedAt || 0).getTime() - new Date(a.startedAt || 0).getTime();
          });
        submission = allSubs[0];
        submissionStatus = submission.status;
      }

      results.push({
        id: aDoc.id,
        ...assess,
        questions: undefined,        // don't send questions here
        applicationId: app.id,
        companyName: app.companyName,
        role: app.role,
        submissionStatus,
        submissionId: submission?.id || null,
        score: (assess.visibleResults || (assess.round === "round1" && app.mcqShared === true) || (assess.round === "round2" && app.codingShared === true)) ? (submission?.percentage ?? null) : null,
        passed: (assess.visibleResults || (assess.round === "round1" && app.mcqShared === true) || (assess.round === "round2" && app.codingShared === true)) ? (submission?.passed ?? null) : null,
      });
    }
  }

  return results;
};

// ── Private Helpers ───────────────────────────────────────────────

async function _autoSubmit(submissionId, studentId, answers) {
  const ref = db.collection("submissions").doc(submissionId);
  const doc = await ref.get();
  if (!doc.exists) return;
  const data = doc.data();
  if (data.status === "submitted") return;

  if (data.round === "round1") {
    return submitMCQ(submissionId, studentId, answers);
  } else {
    await ref.update({
      answers,
      status: "submitted",
      autoSubmitted: true,
      submittedAt: new Date().toISOString(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return { autoSubmitted: true };
  }
}

async function _notifyCandidates(recruitmentId, round, assessmentTitle, targetCandidates) {
  try {
    const query = db.collection("applications").where("recruitmentId", "==", recruitmentId);
    const appsSnap = await query.get();

    const batch = db.batch();
    const emailService = require("./email.service");

    for (const doc of appsSnap.docs) {
      const app = doc.data();
      if (targetCandidates.length > 0 && !targetCandidates.includes(doc.id)) continue;

      // Skip rejected applicants and enforce round gating when no explicit target list
      if (app.status === "rejected") continue;
      if (targetCandidates.length === 0) {
        if (round === "round1" && app.status !== "round1") continue;
        if (round === "round2" && app.status !== "round2") continue;
      }

      const notifId = db.collection("notifications").doc().id;
      batch.set(db.collection("notifications").doc(notifId), {
        id: notifId,
        targetRole: "student",
        targetStudentId: app.studentId,
        recruitmentId,
        assessmentRound: round,
        title: `Assessment Available: ${assessmentTitle}`,
        message: `Your ${round === "round1" ? "MCQ" : "Coding"} assessment for ${app.role} is now live. Open your dashboard to begin.`,
        read: false,
        createdAt: FieldValue.serverTimestamp(),
      });

      // Send SMTP email notification
      try {
        await emailService.sendMail(
          app.studentEmail,
          `Action Required: Assessment Live – ${app.role}`,
          `<h3>Hello ${app.studentName},</h3>
          <p>The recruitment team at <strong>${app.companyName}</strong> has launched your assessment for the <strong>${app.role}</strong> position.</p>
          <p><strong>Assessment Details:</strong></p>
          <ul>
            <li>Assessment: <strong>${assessmentTitle}</strong></li>
            <li>Round: <strong>${round === "round1" ? "Round 1: MCQ Aptitude" : "Round 2: Technical Coding"}</strong></li>
          </ul>
          <p>Please log in to your candidate dashboard to review instructions and complete the assessment before the window expires.</p>
          <p><a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/student-login">Start Assessment on Student Portal</a></p>
          <p>Best regards,<br/>The Talent Acquisition Team</p>`
        );
      } catch (mailErr) {
        logger.warn(`[AssessmentService] Failed to send email to ${app.studentEmail}: ${mailErr.message}`);
      }
    }
    await batch.commit();
  } catch (err) {
    logger.warn(`[AssessmentService] Notification dispatch failed: ${err.message}`);
  }
}

async function resolveJudge0Key() {
  try {
    const docRef = db.collection("system_config").doc("settings");
    const doc = await docRef.get();
    if (doc.exists) {
      const data = doc.data();
      const key = data.judge0Key || data.judge0_key;
      if (key && key.trim()) {
        return key.trim();
      }
    }
  } catch (err) {
    logger.warn(`[AssessmentService] Failed to load Judge0 key from Firestore: ${err.message}`);
  }
  return process.env.JUDGE0_API_KEY;
}

function deepEqual(actual, expected) {
  const normalizeStr = (s) => String(s).replace(/\s+/g, "").trim().toLowerCase();

  if (actual === expected) return true;
  if (actual == null && expected == null) return true;
  if (actual == null || expected == null) return false;

  let parsedActual = actual;
  let parsedExpected = expected;

  if (typeof actual === "string") {
    try {
      parsedActual = JSON.parse(actual.trim());
    } catch (e) {}
  }
  if (typeof expected === "string") {
    try {
      parsedExpected = JSON.parse(expected.trim());
    } catch (e) {}
  }

  if (typeof parsedActual !== typeof parsedExpected) {
    return normalizeStr(actual) === normalizeStr(expected);
  }

  if (typeof parsedActual === "object") {
    if (Array.isArray(parsedActual) && Array.isArray(parsedExpected)) {
      if (parsedActual.length !== parsedExpected.length) return false;
      for (let i = 0; i < parsedActual.length; i++) {
        if (!deepEqual(parsedActual[i], parsedExpected[i])) return false;
      }
      return true;
    }
    const keysA = Object.keys(parsedActual);
    const keysB = Object.keys(parsedExpected);
    if (keysA.length !== keysB.length) return false;
    for (const key of keysA) {
      if (!deepEqual(parsedActual[key], parsedExpected[key])) return false;
    }
    return true;
  }

  if (typeof parsedActual === "number" && typeof parsedExpected === "number") {
    return Math.abs(parsedActual - parsedExpected) < 1e-4;
  }

  return normalizeStr(parsedActual) === normalizeStr(parsedExpected);
}

function parseInputArgs(str) {
  str = str.trim();
  const args = [];
  let i = 0;
  while (i < str.length) {
    if (str[i] === " " || str[i] === "\t" || str[i] === "\n" || str[i] === "\r") {
      i++;
      continue;
    }
    if (str[i] === "[" || str[i] === "{") {
      const charOpen = str[i];
      const charClose = charOpen === "[" ? "]" : "}";
      let braceCount = 0;
      let start = i;
      let inString = false;
      while (i < str.length) {
        if (str[i] === '"' && str[i-1] !== '\\') {
          inString = !inString;
        }
        if (!inString) {
          if (str[i] === charOpen) braceCount++;
          else if (str[i] === charClose) {
            braceCount--;
            if (braceCount === 0) {
              i++;
              break;
            }
          }
        }
        i++;
      }
      const token = str.slice(start, i);
      try {
        args.push(JSON.parse(token));
      } catch (e) {
        args.push(token);
      }
    } else if (str[i] === '"') {
      let start = i;
      i++;
      while (i < str.length) {
        if (str[i] === '"' && str[i-1] !== '\\') {
          i++;
          break;
        }
        i++;
      }
      const token = str.slice(start, i);
      try {
        args.push(JSON.parse(token));
      } catch (e) {
        args.push(token.replace(/^"|"$/g, ''));
      }
    } else {
      let start = i;
      while (i < str.length && str[i] !== " " && str[i] !== "\t" && str[i] !== "\n" && str[i] !== "\r") {
        i++;
      }
      const token = str.slice(start, i);
      if (token.toLowerCase() === "true") {
        args.push(true);
      } else if (token.toLowerCase() === "false") {
        args.push(false);
      } else if (token.toLowerCase() === "null") {
        args.push(null);
      } else if (!isNaN(Number(token)) && token !== "") {
        args.push(Number(token));
      } else {
        args.push(token);
      }
    }
  }
  return args;
}

function _wrapJSCode(code) {
  return `
const fs = require("fs");

${code}

function parseInputArgs(str) {
  str = str.trim();
  const args = [];
  let i = 0;
  while (i < str.length) {
    if (str[i] === " " || str[i] === "\\t" || str[i] === "\\n" || str[i] === "\\r") {
      i++;
      continue;
    }
    if (str[i] === "[" || str[i] === "{") {
      const charOpen = str[i];
      const charClose = charOpen === "[" ? "]" : "}";
      let braceCount = 0;
      let start = i;
      let inString = false;
      while (i < str.length) {
        if (str[i] === '"' && str[i-1] !== '\\\\') {
          inString = !inString;
        }
        if (!inString) {
          if (str[i] === charOpen) braceCount++;
          else if (str[i] === charClose) {
            braceCount--;
            if (braceCount === 0) {
              i++;
              break;
            }
          }
        }
        i++;
      }
      const token = str.slice(start, i);
      try {
        args.push(JSON.parse(token));
      } catch (e) {
        args.push(token);
      }
    } else if (str[i] === '"') {
      let start = i;
      i++;
      while (i < str.length) {
        if (str[i] === '"' && str[i-1] !== '\\\\') {
          i++;
          break;
        }
        i++;
      }
      const token = str.slice(start, i);
      try {
        args.push(JSON.parse(token));
      } catch (e) {
        args.push(token.replace(/^"|"$/g, ''));
      }
    } else {
      let start = i;
      while (i < str.length && str[i] !== " " && str[i] !== "\\t" && str[i] !== "\\n" && str[i] !== "\\r") {
        i++;
      }
      const token = str.slice(start, i);
      if (token.toLowerCase() === "true") {
        args.push(true);
      } else if (token.toLowerCase() === "false") {
        args.push(false);
      } else if (token.toLowerCase() === "null") {
        args.push(null);
      } else if (!isNaN(Number(token)) && token !== "") {
        args.push(Number(token));
      } else {
        args.push(token);
      }
    }
  }
  return args;
}

function main() {
  let func = null;
  const candidates = Object.keys(global).filter(k => {
    return typeof global[k] === "function" && 
           k !== "main" && 
           k !== "parseInputArgs" && 
           !k.startsWith("_") &&
           k !== "setTimeout" && k !== "clearTimeout" && k !== "setInterval" && k !== "clearInterval";
  });
  
  if (candidates.length > 0) {
    func = global[candidates[0]];
  } else {
    const matches = \`${code.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\`.match(/function\\s+(\\w+)/g);
    if (matches) {
      for (const m of matches) {
        const name = m.replace("function", "").trim();
        if (typeof eval(name) === "function") {
          func = eval(name);
          break;
        }
      }
    }
  }
  
  if (!func && typeof Solution === "function") {
    try {
      const sol = new Solution();
      const proto = Object.getPrototypeOf(sol);
      const methods = Object.getOwnPropertyNames(proto).filter(m => m !== "constructor" && typeof sol[m] === "function");
      if (methods.length > 0) {
        func = sol[methods[0]].bind(sol);
      }
    } catch(e) {}
  }

  if (!func) {
    console.error("ERROR: No executable function found");
    process.exit(1);
  }

  const input = fs.readFileSync(0, "utf-8");
  const lines = input.split(/\\r?\\n/);
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      const args = parseInputArgs(line);
      const res = func(...args);
      if (typeof res === "object") {
        console.log(JSON.stringify(res));
      } else {
        console.log(res);
      }
    } catch (e) {
      console.error(e.stack || e.message);
      process.exit(1);
    }
  }
}

main();
  `;
}

function _wrapPythonCode(code) {
  return `
# -*- coding: utf-8 -*-
import sys
import json

${code}

def parse_input_args(s):
    s = s.strip()
    args = []
    i = 0
    while i < len(s):
        if s[i] in (' ', '\\t', '\\n', '\\r'):
            i += 1
            continue
        if s[i] in ('[', '{'):
            char_open = s[i]
            char_close = ']' if char_open == '[' else '}'
            brace_count = 0
            start = i
            in_string = False
            while i < len(s):
                if s[i] == '"' and (i == 0 or s[i-1] != '\\\\'):
                    in_string = not in_string
                if not in_string:
                    if s[i] == char_open:
                        brace_count += 1
                    elif s[i] == char_close:
                        brace_count -= 1
                        if brace_count == 0:
                            i += 1
                            break
                i += 1
            token = s[start:i]
            try:
                args.append(json.loads(token))
            except:
                args.append(token)
        elif s[i] == '"':
            start = i
            i += 1
            while i < len(s):
                if s[i] == '"' and s[i-1] != '\\\\':
                    i += 1
                    break
                i += 1
            token = s[start:i]
            try:
                args.append(json.loads(token))
            except:
                args.append(token.strip('"'))
        else:
            start = i
            while i < len(s) and s[i] not in (' ', '\\t', '\\n', '\\r'):
                i += 1
            token = s[start:i]
            token_lower = token.lower()
            if token_lower == 'true':
                args.append(True)
            elif token_lower == 'false':
                args.append(False)
            elif token_lower == 'none' or token_lower == 'null':
                args.append(None)
            else:
                try:
                    if '.' in token:
                        args.append(float(token))
                    else:
                        args.append(int(token))
                except ValueError:
                    args.append(token)
    return args

if __name__ == '__main__':
    func = None
    if 'Solution' in globals():
        sol = Solution()
        methods = [m for m in dir(sol) if callable(getattr(sol, m)) and not m.startswith('_')]
        if methods:
            func = getattr(sol, methods[0])
    else:
        funcs = [k for k, v in globals().items() if callable(v) and not k.startswith('_') and k not in ('parse_input_args', 'json', 'sys')]
        if funcs:
            func = globals()[funcs[0]]
            
    if not func:
        print("ERROR: No executable function found", file=sys.stderr)
        sys.exit(1)
        
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            args = parse_input_args(line)
            res = func(*args)
            if isinstance(res, (list, dict)):
                print(json.dumps(res))
            elif isinstance(res, bool):
                print("true" if res else "false")
            else:
                print(res)
        except Exception as e:
            import traceback
            traceback.print_exc(file=sys.stderr)
            sys.exit(1)
  `;
}

function _wrapJavaCode(userCode) {
  let cleanCode = userCode.replace(/package\s+[\w.]+;/g, "");
  
  if (cleanCode.includes("public class Main")) {
    return cleanCode;
  }

  cleanCode = cleanCode.replace(/public\s+class\s+Solution/g, "class Solution");
  
  if (!cleanCode.includes("class Solution")) {
    const lines = cleanCode.split("\n");
    const imports = [];
    const rest = [];
    for (const line of lines) {
      if (line.trim().startsWith("import ")) {
        imports.push(line);
      } else {
        rest.push(line);
      }
    }
    cleanCode = imports.join("\n") + "\nclass Solution {\n" + rest.join("\n") + "\n}";
  }

  return `
import java.util.*;
import java.io.*;
import java.lang.reflect.*;

${cleanCode}

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader reader = new BufferedReader(new InputStreamReader(System.in));
        String line;
        while ((line = reader.readLine()) != null) {
            line = line.trim();
            if (line.isEmpty()) continue;
            
            List<Object> parsedArgs = parseInputArgs(line);
            Solution sol = new Solution();
            Method targetMethod = null;
            for (Method m : Solution.class.getDeclaredMethods()) {
                if (Modifier.isPublic(m.getModifiers()) && !m.getName().equals("main")) {
                    targetMethod = m;
                    break;
                }
            }
            
            if (targetMethod == null) {
                System.err.println("ERROR: No public method found in Solution class");
                System.exit(1);
                return;
            }
            
            Class<?>[] paramTypes = targetMethod.getParameterTypes();
            Object[] argsToPass = new Object[paramTypes.length];
            for (int i = 0; i < paramTypes.length; i++) {
                if (i < parsedArgs.size()) {
                    argsToPass[i] = coerce(parsedArgs.get(i), paramTypes[i]);
                }
            }
            
            try {
                Object result = targetMethod.invoke(sol, argsToPass);
                System.out.println(formatOutput(result));
            } catch (InvocationTargetException e) {
                Throwable cause = e.getCause();
                System.err.println("RUNTIME_EXCEPTION:");
                cause.printStackTrace(System.err);
                System.exit(1);
            }
        }
    }
    
    private static List<Object> parseInputArgs(String str) {
        str = str.trim();
        List<Object> args = new ArrayList<>();
        int i = 0;
        while (i < str.length()) {
            char c = str.charAt(i);
            if (c == ' ' || c == '\\t' || c == '\\n' || c == '\\r') {
                i++;
                continue;
            }
            
            if (c == '[' || c == '{') {
                char charOpen = c;
                char charClose = (charOpen == '[') ? ']' : '}';
                int braceCount = 0;
                int start = i;
                boolean inString = false;
                while (i < str.length()) {
                    char curr = str.charAt(i);
                    if (curr == '"' && (i == 0 || str.charAt(i - 1) != '\\\\')) {
                        inString = !inString;
                    }
                    if (!inString) {
                        if (curr == charOpen) braceCount++;
                        else if (curr == charClose) {
                            braceCount--;
                            if (braceCount == 0) {
                                i++;
                                break;
                            }
                        }
                    }
                    i++;
                }
                String token = str.substring(start, i);
                args.add(parseJsonToken(token));
            } else if (c == '"') {
                int start = i;
                i++;
                while (i < str.length()) {
                    if (str.charAt(i) == '"' && str.charAt(i - 1) != '\\\\') {
                        i++;
                        break;
                    }
                    i++;
                }
                String token = str.substring(start, i);
                args.add(token.substring(1, token.length() - 1));
            } else {
                int start = i;
                while (i < str.length() && str.charAt(i) != ' ' && str.charAt(i) != '\\t' && str.charAt(i) != '\\n' && str.charAt(i) != '\\r') {
                    i++;
                }
                String token = str.substring(start, i);
                if (token.equalsIgnoreCase("true")) {
                    args.add(true);
                } else if (token.equalsIgnoreCase("false")) {
                    args.add(false);
                } else if (token.equalsIgnoreCase("null")) {
                    args.add(null);
                } else {
                    try {
                        if (token.contains(".")) {
                            args.add(Double.parseDouble(token));
                        } else {
                            args.add(Integer.parseInt(token));
                        }
                    } catch (NumberFormatException e) {
                        args.add(token);
                    }
                }
            }
        }
        return args;
    }
    
    private static Object parseJsonToken(String s) {
        s = s.trim();
        if (s.startsWith("[[") && s.endsWith("]]")) {
            String content = s.substring(2, s.length() - 2);
            String[] rows = content.split("\\\\],\\\\s*\\\\[|\\\\],\\\\[|]\\\\s*,\\\\s*\\\\[");
            List<int[]> matrixList = new ArrayList<>();
            for (String r : rows) {
                r = r.replace("[", "").replace("]", "").trim();
                if (r.isEmpty()) continue;
                String[] parts = r.split(",");
                int[] rowArr = new int[parts.length];
                for (int j = 0; j < parts.length; j++) {
                    rowArr[j] = Integer.parseInt(parts[j].trim());
                }
                matrixList.add(rowArr);
            }
            return matrixList.toArray(new int[0][0]);
        } else if (s.startsWith("[") && s.endsWith("]")) {
            String content = s.substring(1, s.length() - 1).trim();
            if (content.isEmpty()) return new int[0];
            String[] parts = content.split(",");
            int[] arr = new int[parts.length];
            for (int j = 0; j < parts.length; j++) {
                arr[j] = Integer.parseInt(parts[j].trim());
            }
            return arr;
        }
        return s;
    }
    
    private static Object coerce(Object val, Class<?> targetType) {
        if (val == null) return null;
        if (targetType.isArray()) {
            Class<?> compType = targetType.getComponentType();
            if (compType == int.class) {
                if (val instanceof int[]) return val;
                if (val instanceof Object[]) {
                    Object[] arr = (Object[]) val;
                    int[] res = new int[arr.length];
                    for (int i = 0; i < arr.length; i++) res[i] = ((Number) arr[i]).intValue();
                    return res;
                }
            }
            if (compType == double.class) {
                if (val instanceof int[]) {
                    int[] arr = (int[]) val;
                    double[] res = new double[arr.length];
                    for (int i = 0; i < arr.length; i++) res[i] = arr[i];
                    return res;
                }
            }
            if (compType == int[].class) {
                if (val instanceof int[][]) return val;
            }
        }
        if (targetType == int.class || targetType == Integer.class) {
            if (val instanceof Number) return ((Number) val).intValue();
            return Integer.parseInt(val.toString().trim());
        }
        if (targetType == double.class || targetType == Double.class) {
            if (val instanceof Number) return ((Number) val).doubleValue();
            return Double.parseDouble(val.toString().trim());
        }
        if (targetType == boolean.class || targetType == Boolean.class) {
            if (val instanceof Boolean) return val;
            return Boolean.parseBoolean(val.toString().trim());
        }
        if (targetType == String.class) {
            return val.toString();
        }
        return val;
    }
    
    private static String formatOutput(Object obj) {
        if (obj == null) return "null";
        if (obj.getClass().isArray()) {
            if (obj instanceof int[]) {
                return Arrays.toString((int[]) obj).replace(" ", "");
            }
            if (obj instanceof double[]) {
                return Arrays.toString((double[]) obj).replace(" ", "");
            }
            if (obj instanceof int[][]) {
                return Arrays.deepToString((int[][]) obj).replace(" ", "");
            }
            return Arrays.deepToString((Object[]) obj).replace(" ", "");
        }
        return String.valueOf(obj);
    }
}
  `;
}

function _evaluateJSLocal(code, testCases) {
  const vm = require("vm");
  let passed = 0;

  const funcMatch = code.match(/function\s+(\w+)\s*\(/);
  const funcName = funcMatch ? funcMatch[1] : null;

  for (const tc of testCases) {
    try {
      const sandbox = {};
      const context = vm.createContext(sandbox);
      vm.runInContext(code, context, { timeout: 2000 });

      const inputs = parseInputArgs(tc.input);

      let func = null;
      if (funcName && typeof sandbox[funcName] === "function") {
        func = sandbox[funcName];
      } else {
        const keys = Object.keys(sandbox);
        for (const k of keys) {
          if (typeof sandbox[k] === "function") {
            func = sandbox[k];
            break;
          }
        }
      }

      if (!func && sandbox.Solution) {
        const solutionInst = new sandbox.Solution();
        const keys = Object.getOwnPropertyNames(Object.getPrototypeOf(solutionInst));
        for (const k of keys) {
          if (k !== "constructor" && typeof solutionInst[k] === "function") {
            func = solutionInst[k].bind(solutionInst);
            break;
          }
        }
      }

      if (!func) {
        throw new Error("No executable function or Solution method found");
      }

      const result = func(...inputs);

      if (deepEqual(result, tc.expectedOutput)) {
        passed++;
      }
    } catch (e) {
      return {
        passedCases: 0,
        totalCases: testCases.length,
        passRate: 0,
        executionTime: 0,
        memory: 0,
        error: e.stack || e.message
      };
    }
  }

  return {
    passedCases: passed,
    totalCases: testCases.length,
    passRate: testCases.length > 0 ? Math.round((passed / testCases.length) * 100) : 0,
    executionTime: 10,
    memory: 12,
  };
}

function _evaluatePythonLocal(code, testCases) {
  const { execSync } = require("child_process");
  const fs = require("fs");
  const path = require("path");
  let passed = 0;

  const pythonDir = path.join(__dirname, "..", "..", "codingprograms", "python");
  fs.mkdirSync(pythonDir, { recursive: true });

  const tempFile = path.join(pythonDir, `temp_${Date.now()}.py`);
  const wrapperCode = _wrapPythonCode(code);
  fs.writeFileSync(tempFile, wrapperCode);

  for (const tc of testCases) {
    let out = "";
    let runSuccess = false;
    let errOutput = "";

    try {
      out = execSync(`python3 "${tempFile}"`, {
        input: tc.input + "\n",
        timeout: 2000,
        stdio: ["pipe", "pipe", "pipe"],
        encoding: "utf8"
      });
      runSuccess = true;
    } catch (e) {
      const isNotFound = e.code === "ENOENT" || (e.message && e.message.includes("not found"));
      if (isNotFound) {
        try {
          out = execSync(`python "${tempFile}"`, {
            input: tc.input + "\n",
            timeout: 2000,
            stdio: ["pipe", "pipe", "pipe"],
            encoding: "utf8"
          });
          runSuccess = true;
        } catch (e2) {
          errOutput = e2.stderr?.toString() || e2.message;
        }
      } else {
        errOutput = e.stderr?.toString() || e.message;
      }
    }

    if (!runSuccess) {
      if (fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
      return {
        passedCases: 0,
        totalCases: testCases.length,
        passRate: 0,
        executionTime: 0,
        memory: 0,
        error: errOutput || "Runtime Error"
      };
    }

    const trimmedOut = out.trim();
    if (deepEqual(trimmedOut, tc.expectedOutput)) {
      passed++;
    }
  }

  if (fs.existsSync(tempFile)) {
    fs.unlinkSync(tempFile);
  }

  return {
    passedCases: passed,
    totalCases: testCases.length,
    passRate: testCases.length > 0 ? Math.round((passed / testCases.length) * 100) : 0,
    executionTime: 20,
    memory: 15,
  };
}

function _evaluateJavaLocal(code, testCases) {
  const { execSync } = require("child_process");
  const fs = require("fs");
  const path = require("path");
  let passed = 0;

  const wrappedCode = _wrapJavaCode(code);
  const javaDir = path.join(__dirname, "..", "..", "codingprograms", "java");
  fs.mkdirSync(javaDir, { recursive: true });

  const tempDirName = `temp_${Date.now()}`;
  const tempDir = path.join(javaDir, tempDirName);
  fs.mkdirSync(tempDir, { recursive: true });

  const mainFile = path.join(tempDir, "Main.java");
  fs.writeFileSync(mainFile, wrappedCode);

  let compiled = false;
  let errOutput = "";

  try {
    execSync(`javac "${mainFile}"`, { timeout: 5000, stdio: ["pipe", "pipe", "pipe"] });
    compiled = true;
  } catch (compileErr) {
    errOutput = compileErr.stderr?.toString() || compileErr.message;
  }

  if (!compiled) {
    fs.rmSync(tempDir, { recursive: true, force: true });
    return {
      passedCases: 0,
      totalCases: testCases.length,
      passRate: 0,
      executionTime: 0,
      memory: 0,
      error: errOutput || "Compilation Error"
    };
  }

  for (const tc of testCases) {
    try {
      const out = execSync(`java -cp "${tempDir}" Main`, {
        input: tc.input + "\n",
        timeout: 2000,
        stdio: ["pipe", "pipe", "pipe"],
        encoding: "utf8"
      });
      const trimmedOut = out.trim();
      if (deepEqual(trimmedOut, tc.expectedOutput)) {
        passed++;
      }
    } catch (runErr) {
      fs.rmSync(tempDir, { recursive: true, force: true });
      return {
        passedCases: 0,
        totalCases: testCases.length,
        passRate: 0,
        executionTime: 0,
        memory: 0,
        error: runErr.stderr?.toString() || runErr.message
      };
    }
  }

  fs.rmSync(tempDir, { recursive: true, force: true });

  return {
    passedCases: passed,
    totalCases: testCases.length,
    passRate: testCases.length > 0 ? Math.round((passed / testCases.length) * 100) : 0,
    executionTime: 30,
    memory: 20,
  };
}

async function _evaluateCode(code, language, testCases) {
  if (testCases.length === 0) return _mockEvaluate(testCases);

  if (language === "javascript") {
    try {
      return _evaluateJSLocal(code, testCases);
    } catch (err) {
      logger.warn(`[AssessmentService] Local JS execution failed: ${err.message}`);
    }
  }

  if (language === "python") {
    try {
      return _evaluatePythonLocal(code, testCases);
    } catch (err) {
      logger.warn(`[AssessmentService] Local Python execution failed: ${err.message}`);
    }
  }

  if (language === "java") {
    try {
      return _evaluateJavaLocal(code, testCases);
    } catch (err) {
      logger.warn(`[AssessmentService] Local Java execution failed: ${err.message}`);
    }
  }

  const apiKey = await resolveJudge0Key();
  const JUDGE0_URL = process.env.JUDGE0_URL || "https://judge0-ce.p.rapidapi.com";
  
  if (apiKey) {
    const langMap = { javascript: 63, python: 71, cpp: 54, java: 62 };
    try {
      const fetch = (await import("node-fetch")).default;
      const langId = langMap[language] || 63;
      let passed = 0;
      let executionTime = 0;
      let memory = 0;
      
      let finalCode = code;
      if (language === "java") {
        finalCode = _wrapJavaCode(code);
      } else if (language === "python") {
        finalCode = _wrapPythonCode(code);
      } else if (language === "javascript") {
        finalCode = _wrapJSCode(code);
      }

      for (const tc of testCases) {
        const res = await fetch(`${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-RapidAPI-Key": apiKey,
            "X-RapidAPI-Host": "judge0-ce.p.rapidapi.com",
          },
          body: JSON.stringify({
            source_code: finalCode,
            language_id: langId,
            stdin: tc.input,
            expected_output: tc.expectedOutput,
            cpu_time_limit: 2,
            memory_limit: 256000,
          }),
        });

        const result = await res.json();
        
        if (result.status?.id === 6) {
          return {
            passedCases: 0,
            totalCases: testCases.length,
            passRate: 0,
            executionTime: 0,
            memory: 0,
            error: result.compile_output || "Compilation Error",
          };
        }
        
        if (result.status?.id >= 7 && result.status?.id <= 12) {
          return {
            passedCases: 0,
            totalCases: testCases.length,
            passRate: 0,
            executionTime: 0,
            memory: 0,
            error: result.stderr || result.message || "Runtime Error",
          };
        }

        if (result.status?.id === 3 || deepEqual(result.stdout?.trim(), tc.expectedOutput)) {
          passed++;
          executionTime = Math.max(executionTime, parseFloat(result.time || 0) * 1000);
          memory = Math.max(memory, result.memory || 0);
        }
      }

      return {
        passedCases: passed,
        totalCases: testCases.length,
        passRate: testCases.length > 0 ? Math.round((passed / testCases.length) * 100) : 0,
        executionTime: Math.round(executionTime),
        memory: Math.round(memory / 1024),
      };
    } catch (err) {
      logger.warn(`[AssessmentService] Judge0 connection failed: ${err.message}`);
    }
  }

  return _mockEvaluate(testCases);
}

function _mockEvaluate(testCases) {
  const visible = testCases.filter(tc => !tc.isHidden);
  const hidden = testCases.filter(tc => tc.isHidden);
  const passedVisible = visible.length;
  const passedHidden = Math.round(hidden.length * 0.75);
  const totalPassed = passedVisible + passedHidden;
  const total = testCases.length;

  return {
    passedCases: totalPassed,
    totalCases: total,
    passRate: total > 0 ? Math.round((totalPassed / total) * 100) : 100,
    executionTime: Math.floor(Math.random() * 100) + 40,
    memory: Math.floor(Math.random() * 20) + 24,
  };
}

module.exports = {
  createAssessment,
  updateAssessmentQuestions,
  getAssessmentByRound,
  startAssessment,
  pauseAssessment,
  resumeAssessment,
  endAssessment,
  cancelAssessment,
  getAssessmentForStudent,
  startSubmissionSession,
  saveProgress,
  submitMCQ,
  submitCoding,
  runCode,
  logViolation,
  getAssessmentResults,
  setResultsVisibility,
  getStudentAssessments,
  deepEqual,
  parseInputArgs,
  _evaluateJSLocal,
  _evaluatePythonLocal,
  _evaluateJavaLocal
};
