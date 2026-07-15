/**
 * Student Router
 *
 * All routes require candidate authentication, status checking, and "student" role validation.
 * Covers: Applications, Invitations, Assessments, Submissions, Interviews, Offers, Documents, Notifications.
 */
const express = require("express");
const router  = express.Router();

const studentService     = require("../services/student.service");
const assessmentService  = require("../services/assessment.service");
const interviewService   = require("../services/interview.service");
const offerService       = require("../services/offer.service");
const { verifyToken }         = require("../middleware/auth");
const { requireRole }         = require("../middleware/roleAuth");
const { requireActiveStatus } = require("../middleware/statusCheck");

// ── Global Student Auth Gates ────────────────────────────────────
router.use(verifyToken);
router.use(requireRole(["student"]));
router.use(requireActiveStatus);

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════

router.get("/dashboard/summary", async (req, res, next) => {
  try {
    const email = req.decodedToken?.email || "";
    const summary = await studentService.getDashboardSummary(req.uid, email);
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// RECRUITMENTS & APPLICATIONS
// ═══════════════════════════════════════════════════════════════════

router.get("/recruitments/open", async (req, res, next) => {
  try {
    const list = await studentService.getOpenRecruitments(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get("/applications", async (req, res, next) => {
  try {
    const list = await studentService.getApplications(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.get("/applications/:id", async (req, res, next) => {
  try {
    const data = await studentService.getApplicationById(req.params.id, req.uid);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

router.post("/applications/:recruitmentId/apply", async (req, res, next) => {
  try {
    const { coverNote, resumeId } = req.body;
    const result = await studentService.applyToRecruitment(req.uid, req.params.recruitmentId, coverNote, resumeId);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ── Legacy submit endpoints (kept for backward compatibility) ─────
router.patch("/applications/:id/submit-mcq", async (req, res, next) => {
  try {
    const result = await studentService.submitMCQTest(req.params.id, req.uid);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.patch("/applications/:id/submit-coding", async (req, res, next) => {
  try {
    const result = await studentService.submitCodingTest(req.params.id, req.uid);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// INVITATIONS
// ═══════════════════════════════════════════════════════════════════

router.get("/invitations", async (req, res, next) => {
  try {
    const email = req.decodedToken?.email || "";
    const list = await studentService.getInvitations(email);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.patch("/invitations/:id", async (req, res, next) => {
  try {
    const email = req.decodedToken?.email || "";
    const { status, reason } = req.body;
    if (!status || !["accepted", "declined"].includes(status)) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Status must be accepted or declined" } });
    }
    const result = await studentService.respondToInvitation(req.params.id, req.uid, email, status, reason);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// ASSESSMENTS
// ═══════════════════════════════════════════════════════════════════

/**
 * GET /api/student/assessments
 * List all available assessments for this student
 */
router.get("/assessments", async (req, res, next) => {
  try {
    const list = await assessmentService.getStudentAssessments(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * GET /api/student/assessments/:assessmentId
 * Get assessment details + questions (safe — no correct answers)
 * Enforces window and eligibility checks
 */
router.get("/assessments/:assessmentId", async (req, res, next) => {
  try {
    const { applicationId } = req.query;
    if (!applicationId) return res.status(400).json({ success: false, error: { message: "applicationId required" } });
    const data = await assessmentService.getAssessmentForStudent(req.params.assessmentId, req.uid, applicationId);
    res.json({ success: true, data });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// SUBMISSIONS
// ═══════════════════════════════════════════════════════════════════

/**
 * POST /api/student/submissions/start
 * Start a new assessment session. Enforces single-session.
 * Body: { assessmentId, applicationId }
 */
router.post("/submissions/start", async (req, res, next) => {
  try {
    const { assessmentId, applicationId } = req.body;
    if (!assessmentId || !applicationId) {
      return res.status(400).json({ success: false, error: { message: "assessmentId and applicationId required" } });
    }
    const session = await assessmentService.startSubmissionSession(assessmentId, applicationId, req.uid);
    res.status(201).json({ success: true, data: session });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/student/submissions/:submissionId/progress
 * Auto-save answers without submitting
 */
router.patch("/submissions/:submissionId/progress", async (req, res, next) => {
  try {
    const { answers } = req.body;
    const result = await assessmentService.saveProgress(req.params.submissionId, req.uid, answers || {});
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/student/submissions/:submissionId/submit-mcq
 * Submit MCQ answers — graded immediately server-side
 */
router.post("/submissions/:submissionId/submit-mcq", async (req, res, next) => {
  try {
    const { answers } = req.body;
    if (!answers) return res.status(400).json({ success: false, error: { message: "answers required" } });
    const result = await assessmentService.submitMCQ(req.params.submissionId, req.uid, answers);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/student/submissions/:submissionId/run-code
 * Run code against visible test cases only
 * Body: { code, language, questionId }
 */
router.post("/submissions/:submissionId/run-code", async (req, res, next) => {
  try {
    const { code, language, questionId } = req.body;
    if (!code || !language || !questionId) {
      return res.status(400).json({ success: false, error: { message: "code, language, and questionId required" } });
    }
    const result = await assessmentService.runCode(req.params.submissionId, req.uid, code, language, questionId);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/student/submissions/:submissionId/submit-coding
 * Submit final coding solution
 * Body: { code: { 1: "...", 2: "..." }, language }
 */
router.post("/submissions/:submissionId/submit-coding", async (req, res, next) => {
  try {
    const { code, language } = req.body;
    if (!code || !language) {
      return res.status(400).json({ success: false, error: { message: "code and language required" } });
    }
    const result = await assessmentService.submitCoding(req.params.submissionId, req.uid, code, language);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/student/submissions/:submissionId/violation
 * Log an anti-cheat violation
 * Body: { type: "tab_switch" | "fullscreen_exit" | "right_click" | "paste_attempt" | ... }
 */
router.post("/submissions/:submissionId/violation", async (req, res, next) => {
  try {
    const { type } = req.body;
    if (!type) return res.status(400).json({ success: false, error: { message: "violation type required" } });
    const result = await assessmentService.logViolation(req.params.submissionId, req.uid, type);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// INTERVIEWS
// ═══════════════════════════════════════════════════════════════════

/**
 * GET /api/student/interviews
 * List student's scheduled interviews
 */
router.get("/interviews", async (req, res, next) => {
  try {
    const list = await interviewService.getStudentInterviews(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});
router.get("/interviews/:id", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    
    const data = doc.data();
    if (data.studentId !== req.uid) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    // Process heartbeat
    const micOn = req.query.micOn === 'true';
    const camOn = req.query.camOn === 'true';
    const handRaised = req.query.handRaised === 'true';
    const now = new Date();
    
    let participants = data.participants || [];
    // Remove stale participants (older than 6 seconds)
    participants = participants.filter(p => {
      if (!p.lastSeen) return false;
      const elapsed = (now - new Date(p.lastSeen)) / 1000;
      return elapsed < 6;
    });
    
    // Add/Update current participant
    const idx = participants.findIndex(p => p.uid === req.uid);
    const userRecord = {
      uid: req.uid,
      name: data.studentName || "Candidate",
      role: "student",
      micOn,
      camOn,
      handRaised,
      lastSeen: now.toISOString()
    };
    
    if (idx !== -1) {
      participants[idx] = userRecord;
    } else {
      participants.push(userRecord);
    }
    
    // Filter old reactions (older than 5 seconds)
    let reactions = data.reactions || [];
    reactions = reactions.filter(r => (Date.now() - r.timestamp) < 5000);
    
    await docRef.update({ participants, reactions });
    
    const updatedDoc = await docRef.get();
    res.json({ success: true, data: updatedDoc.data() });
  } catch (err) { next(err); }
});

router.patch("/interviews/:id/lobby", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().studentId !== req.uid) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    await docRef.update({ studentInLobby: true, updatedAt: new Date().toISOString() });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.post("/interviews/:id/chat", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const { sender, text } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().studentId !== req.uid) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    const message = {
      sender: sender || "Candidate",
      text: text || "",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };
    
    const chatMessages = doc.data().chatMessages || [];
    chatMessages.push(message);
    
    await docRef.update({
      chatMessages,
      updatedAt: new Date().toISOString()
    });
    res.json({ success: true, data: message });
  } catch (err) { next(err); }
});
router.post("/interviews/:id/signal", async (req, res, next) => {
  try {
    const { db, FieldValue } = require("../config/firebase");
    const { offer, answer, candidate } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().studentId !== req.uid) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    const updateData = {};
    if (offer) updateData.offer = offer;
    if (answer) updateData.answer = answer;
    
    if (candidate) {
      updateData.candidates = FieldValue.arrayUnion(candidate);
    }
    
    if (Object.keys(updateData).length > 0) {
      await docRef.update(updateData);
    }
    res.json({ success: true });
  } catch (err) { next(err); }
});router.post("/interviews/:id/react", async (req, res, next) => {
  try {
    const { db, FieldValue } = require("../config/firebase");
    const { emoji } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().studentId !== req.uid) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    const reaction = {
      id: Math.random().toString(36).substring(7),
      sender: doc.data().studentName || "Candidate",
      emoji: emoji || "👏",
      timestamp: Date.now()
    };
    
    await docRef.update({
      reactions: FieldValue.arrayUnion(reaction)
    });
    res.json({ success: true, data: reaction });
  } catch (err) { next(err); }
});


// ═══════════════════════════════════════════════════════════════════
// OFFERS
// ═══════════════════════════════════════════════════════════════════

/**
 * GET /api/student/offers
 * List student's offer letters
 */
router.get("/offers", async (req, res, next) => {
  try {
    const list = await offerService.getStudentOffers(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/student/offers/:offerId/respond
 * Accept or decline an offer
 * Body: { response: "accepted" | "declined", reason?: string }
 */
router.patch("/offers/:offerId/respond", async (req, res, next) => {
  try {
    const { response, reason } = req.body;
    if (!response || !["accepted", "declined"].includes(response)) {
      return res.status(400).json({ success: false, error: { message: "response must be accepted or declined" } });
    }
    const result = await offerService.respondToOffer(req.params.offerId, req.uid, response, reason);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// DOCUMENTS
// ═══════════════════════════════════════════════════════════════════

router.get("/documents", async (req, res, next) => {
  try {
    const list = await studentService.getDocuments(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post("/documents", async (req, res, next) => {
  try {
    const { name, size, fileData } = req.body;
    if (!name || !size) return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Document name and size are required" } });
    const result = await studentService.createDocument(req.uid, name, size, fileData);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.delete("/documents/:id", async (req, res, next) => {
  try {
    await studentService.deleteDocument(req.params.id, req.uid);
    res.json({ success: true, message: "Document record deleted" });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════

router.get("/notifications", async (req, res, next) => {
  try {
    const list = await studentService.getNotifications(req.uid);
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.patch("/notifications/:id/read", async (req, res, next) => {
  try {
    const { db, FieldValue } = require("../config/firebase");
    await db.collection("notifications").doc(req.params.id).update({ read: true });
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
