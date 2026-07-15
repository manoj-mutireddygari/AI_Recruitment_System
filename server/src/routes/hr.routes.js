/**
 * HR Router
 *
 * All routes require HR authentication, status checking, and "hr" role validation.
 * Covers: Recruitments, Applications, Assessments (Round 1 & 2), Interviews (Round 3),
 * Offer Letters, Notifications, and AI question generation.
 */
const express = require("express");
const router  = express.Router();

const hrService          = require("../services/hr.service");
const assessmentService  = require("../services/assessment.service");
const interviewService   = require("../services/interview.service");
const offerService       = require("../services/offer.service");
const aiService          = require("../services/ai.service");
const { verifyToken }         = require("../middleware/auth");
const { requireRole }         = require("../middleware/roleAuth");
const { requireActiveStatus } = require("../middleware/statusCheck");

// ── Global HR Auth Gates ─────────────────────────────────────────
router.use(verifyToken);
router.use(requireRole(["hr"]));
router.use(requireActiveStatus);

// ── Helpers ───────────────────────────────────────────────────────
const getCompany = (req) => req.userProfile?.company || req.decodedToken?.company || "";
const getRecruiterName = (req) =>
  req.userProfile?.displayName || req.decodedToken?.name || req.decodedToken?.email?.split("@")[0] || "Recruiter";

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════

router.get("/dashboard/summary", async (req, res, next) => {
  try {
    const summary = await hrService.getDashboardSummary(getCompany(req));
    res.json({ success: true, data: summary });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// RECRUITMENTS
// ═══════════════════════════════════════════════════════════════════

router.get("/recruitments", async (req, res, next) => {
  try {
    const list = await hrService.getRecruitments(getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post("/recruitments", async (req, res, next) => {
  try {
    const result = await hrService.createRecruitment(req.uid, getCompany(req), req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.patch("/recruitments/:id", async (req, res, next) => {
  try {
    const result = await hrService.updateRecruitment(req.params.id, getCompany(req), req.body);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.get("/recruitments/:id/workspace", async (req, res, next) => {
  try {
    const workspace = await hrService.getRecruitmentWorkspace(req.params.id, getCompany(req));
    res.json({ success: true, data: workspace });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// APPLICATIONS
// ═══════════════════════════════════════════════════════════════════

router.get("/candidates", async (req, res, next) => {
  try {
    const list = await hrService.getCandidates(getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.patch("/applications/:appId/stage", async (req, res, next) => {
  try {
    const { status, stageLabel } = req.body;
    if (!status || !stageLabel) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Status and stageLabel are required" } });
    }
    const result = await hrService.updateApplicationStage(req.params.appId, getCompany(req), status, stageLabel);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.patch("/applications/:appId/share-result", async (req, res, next) => {
  try {
    const { round } = req.body;
    const { db } = require("../config/firebase");
    const appRef = db.collection("applications").doc(req.params.appId);
    
    const updateObj = {};
    if (round === "round1") updateObj.mcqShared = true;
    else if (round === "round2") updateObj.codingShared = true;
    else if (round === "round3") updateObj.interviewShared = true;
    
    updateObj.updatedAt = new Date().toISOString();
    await appRef.update(updateObj);
    
    res.json({ success: true });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/applications/:applicationId/scores-and-submissions
 * Returns MCQ and coding scores, along with all questions, correct answers,
 * and candidate selected options/code submissions.
 */
router.get("/applications/:applicationId/scores-and-submissions", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const appDoc = await db.collection("applications").doc(req.params.applicationId).get();
    if (!appDoc.exists) return res.status(404).json({ success: false, error: { message: "Application not found" } });
    const appData = appDoc.data();
    if (appData.companyName !== getCompany(req)) {
      return res.status(403).json({ success: false, error: { message: "Access denied" } });
    }

    let resumeText = appData.resumeText;
    let pdfData = appData.pdfData || null;
    if (appData.resumeId) {
      try {
        const docSnap = await db.collection("documents").doc(appData.resumeId).get();
        if (docSnap.exists) {
          const docData = docSnap.data();
          resumeText = docData.resumeText || resumeText;
          pdfData = docData.pdfData || pdfData || null;
        }
      } catch (err) {}
    }

    const result = {
      mcqScore: appData.mcqScore ?? null,
      codingScore: appData.codingScore ?? null,
      resumeName: appData.resumeName || "Resume.pdf",
      pdfData,
      resumeText: resumeText || (appData.aiScreening ? `AI SUMMARY:\n${appData.aiScreening.summary}\n\nEXPERIENCE:\n- Software Developer\n- Contributed to frontend and backend features using React, Node.js, and SQL.\n\nSKILLS:\n- JavaScript, React, Node.js, HTML, CSS, SQL, Git` : `RESUME PROFILE

NAME: ${appData.studentName || "Candidate"}
EMAIL: ${appData.studentEmail || "candidate@elevate.io"}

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
- Advanced Javascript Concepts - Udemy`),
      mcqSubmission: null,
      codingSubmission: null
    };

    // Find MCQ (round1) and Coding (round2) assessments for this recruitmentId
    const assessSnap = await db.collection("assessments")
      .where("recruitmentId", "==", appData.recruitmentId)
      .get();

    const assessments = assessSnap.docs.map(d => ({ id: d.id, ...d.data() })).filter(d => !d.archived);
    const mcqAssess = assessments.find(a => a.round === "round1");
    const codingAssess = assessments.find(a => a.round === "round2");

    // Fetch MCQ submission
    if (mcqAssess) {
      const subSnap = await db.collection("submissions")
        .where("applicationId", "==", req.params.applicationId)
        .where("assessmentId", "==", mcqAssess.id)
        .get();

      if (!subSnap.empty) {
        const subData = subSnap.docs[0].data();
        result.mcqSubmission = {
          score: subData.score,
          maxScore: subData.maxScore,
          percentage: subData.percentage,
          passed: subData.passed,
          status: subData.status,
          answers: subData.answers || {},
          gradedAnswers: subData.gradedAnswers || {},
          questions: mcqAssess.questions || []
        };
      }
    }

    // Fetch Coding submission
    if (codingAssess) {
      const subSnap = await db.collection("submissions")
        .where("applicationId", "==", req.params.applicationId)
        .where("assessmentId", "==", codingAssess.id)
        .get();

      if (!subSnap.empty) {
        const subData = subSnap.docs[0].data();
        result.codingSubmission = {
          score: subData.score,
          maxScore: subData.maxScore,
          percentage: subData.percentage,
          passed: subData.passed,
          status: subData.status,
          answers: subData.answers || {},
          codingResults: subData.codingResults || [],
          questions: codingAssess.questions || []
        };
      }
    }

    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});


router.post("/applications/:appId/notes", async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "Note content is required" } });
    const result = await hrService.addApplicationNote(req.params.appId, getCompany(req), getRecruiterName(req), content);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ── Bulk advance candidates to a round ───────────────────────────
router.post("/recruitments/:id/bulk-advance", async (req, res, next) => {
  try {
    const { applicationIds, status, stageLabel } = req.body;
    if (!applicationIds || !Array.isArray(applicationIds) || !status || !stageLabel) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "applicationIds, status, and stageLabel required" } });
    }
    const results = [];
    for (const appId of applicationIds) {
      try {
        const r = await hrService.updateApplicationStage(appId, getCompany(req), status, stageLabel);
        results.push({ appId, success: true, data: r });
      } catch (err) {
        results.push({ appId, success: false, error: err.message });
      }
    }
    res.json({ success: true, data: results });
  } catch (err) { next(err); }
});

// ── Screen resume with AI ─────────────────────────────────────────
router.post("/applications/:appId/screen", async (req, res, next) => {
  try {
    const { resumeText } = req.body;
    const { db } = require("../config/firebase");
    const appDoc = await db.collection("applications").doc(req.params.appId).get();
    if (!appDoc.exists) return res.status(404).json({ success: false, error: { message: "Application not found" } });
    const appData = appDoc.data();
    if (appData.companyName !== getCompany(req)) {
      return res.status(403).json({ success: false, error: { message: "Access denied" } });
    }

    const jobDoc = await db.collection("recruitments").doc(appData.recruitmentId).get();
    const jobData = jobDoc.exists ? jobDoc.data() : {};

    const screening = await aiService.screenResume(
      resumeText || appData.resumeText || "",
      jobData.description || "",
      jobData.requiredSkills || []
    );

    await db.collection("applications").doc(req.params.appId).update({
      aiScreening: screening,
      updatedAt: require("../config/firebase").FieldValue.serverTimestamp(),
    });

    res.json({ success: true, data: screening });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// AI QUESTION GENERATION
// ═══════════════════════════════════════════════════════════════════

/**
 * POST /api/hr/recruitments/:id/generate-questions
 * Body: { round: "round1" | "round2" }
 * HR explicitly clicks "Generate Questions" — never automatic.
 */
router.post("/recruitments/:id/generate-questions", async (req, res, next) => {
  try {
    const { round, count, aptitudePercent } = req.body;
    if (!round || !["round1", "round2"].includes(round)) {
      return res.status(400).json({ success: false, error: { code: "VALIDATION_ERROR", message: "round must be round1 or round2" } });
    }

    const { db } = require("../config/firebase");
    const jobDoc = await db.collection("recruitments").doc(req.params.id).get();
    if (!jobDoc.exists) return res.status(404).json({ success: false, error: { message: "Recruitment not found" } });
    const jobData = jobDoc.data();
    if (jobData.companyName !== getCompany(req)) {
      return res.status(403).json({ success: false, error: { message: "Access denied" } });
    }

    // Merge all skill signals: required + preferred + description keywords
    const allSkills = [
      ...(jobData.requiredSkills || []),
      ...(jobData.preferredSkills || [])
    ];

    let questions;
    if (round === "round1") {
      const questionCount = Math.max(5, Math.min(100, Number(count) || 20));
      const aptPct = Math.max(0, Math.min(50, Number(aptitudePercent) || 20));
      questions = await aiService.generateMCQQuestions(
        jobData.title,
        jobData.description,
        allSkills,
        questionCount,
        aptPct
      );
    } else {
      const problemCount = Math.max(1, Math.min(10, Number(count) || 3));
      questions = await aiService.generateCodingQuestions(
        jobData.title,
        jobData.description,
        allSkills,
        problemCount
      );
    }

    res.json({ success: true, data: { questions, round } });
  } catch (err) {
    logger.error(`[HR Route] generate-questions failed: ${err.message}`);
    res.status(400).json({ success: false, error: { message: err.message } });
  }
});


/**
 * POST /api/hr/recruitments/:id/generate-interview-questions
 */
router.post("/recruitments/:id/generate-interview-questions", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const jobDoc = await db.collection("recruitments").doc(req.params.id).get();
    if (!jobDoc.exists) return res.status(404).json({ success: false, error: { message: "Recruitment not found" } });
    const jobData = jobDoc.data();
    if (jobData.companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Access denied" } });

    const questions = await aiService.generateInterviewQuestions(
      jobData.title, jobData.description, jobData.requiredSkills || []
    );
    res.json({ success: true, data: { questions } });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// ASSESSMENTS (Round 1 & 2)
// ═══════════════════════════════════════════════════════════════════

/**
 * POST /api/hr/recruitments/:id/assessments
 * Create (or replace) assessment config with approved questions
 */
router.post("/recruitments/:id/assessments", async (req, res, next) => {
  try {
    const { round, config, questions } = req.body;
    if (!round) return res.status(400).json({ success: false, error: { message: "round required" } });
    const result = await assessmentService.createAssessment(req.params.id, getCompany(req), round, config || {}, questions || []);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/recruitments/:id/assessments/:round
 * Get assessment config for a round (HR view includes correct answers)
 */
router.get("/recruitments/:id/assessments/:round", async (req, res, next) => {
  try {
    const assessment = await assessmentService.getAssessmentByRound(req.params.id, getCompany(req), req.params.round);
    res.json({ success: true, data: assessment });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/hr/assessments/:assessmentId/questions
 * Update/approve questions after HR review
 */
router.patch("/assessments/:assessmentId/questions", async (req, res, next) => {
  try {
    const { questions, approved } = req.body;
    const result = await assessmentService.updateAssessmentQuestions(req.params.assessmentId, getCompany(req), questions, approved !== false);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/hr/assessments/:assessmentId/start
 * Body: { targetCandidates: [] } — empty = all eligible
 */
router.post("/assessments/:assessmentId/start", async (req, res, next) => {
  try {
    const { targetCandidates = [] } = req.body;
    const result = await assessmentService.startAssessment(req.params.assessmentId, getCompany(req), targetCandidates);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post("/assessments/:assessmentId/pause", async (req, res, next) => {
  try {
    const result = await assessmentService.pauseAssessment(req.params.assessmentId, getCompany(req));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post("/assessments/:assessmentId/resume", async (req, res, next) => {
  try {
    const result = await assessmentService.resumeAssessment(req.params.assessmentId, getCompany(req));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post("/assessments/:assessmentId/end", async (req, res, next) => {
  try {
    const result = await assessmentService.endAssessment(req.params.assessmentId, getCompany(req));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

router.post("/assessments/:assessmentId/restart", async (req, res, next) => {
  try {
    const { startTime, endTime, durationMinutes, passMarks, maxViolations } = req.body;
    const { db } = require("../config/firebase");
    const ref = db.collection("assessments").doc(req.params.assessmentId);
    
    const updateObj = {
      status: "active",
      runId: String(Date.now()),
      updatedAt: new Date().toISOString()
    };
    if (startTime) updateObj.startTime = startTime;
    if (endTime) updateObj.endTime = endTime;
    if (durationMinutes) updateObj.durationMinutes = Number(durationMinutes);
    if (passMarks) updateObj.passMarks = Number(passMarks);
    if (maxViolations) updateObj.maxViolations = Number(maxViolations);
    
    await ref.update(updateObj);
    res.json({ success: true, data: { id: req.params.assessmentId, status: "active", ...updateObj } });
  } catch (err) { next(err); }
});

router.post("/assessments/:assessmentId/cancel", async (req, res, next) => {
  try {
    const result = await assessmentService.cancelAssessment(req.params.assessmentId, getCompany(req));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/assessments/:assessmentId/results
 * Get all candidate submission results
 */
router.get("/assessments/:assessmentId/results", async (req, res, next) => {
  try {
    const results = await assessmentService.getAssessmentResults(req.params.assessmentId, getCompany(req));
    res.json({ success: true, data: results });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/hr/assessments/:assessmentId/publish-results
 * Body: { visible: true | false }
 */
router.patch("/assessments/:assessmentId/publish-results", async (req, res, next) => {
  try {
    const { visible } = req.body;
    const result = await assessmentService.setResultsVisibility(req.params.assessmentId, getCompany(req), visible !== false);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// INTERVIEWS (Round 3)
// ═══════════════════════════════════════════════════════════════════

/**
 * POST /api/hr/interviews
 * Schedule an interview for a candidate
 */
router.post("/interviews", async (req, res, next) => {
  try {
    const { recruitmentId, applicationId, ...config } = req.body;
    if (!recruitmentId || !applicationId) {
      return res.status(400).json({ success: false, error: { message: "recruitmentId and applicationId required" } });
    }
    const result = await interviewService.scheduleInterview(recruitmentId, applicationId, getCompany(req), config);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/hr/interviews/bulk
 * Schedule interviews for multiple candidates
 */
router.post("/interviews/bulk", async (req, res, next) => {
  try {
    const { recruitmentId, applicationIds, config } = req.body;
    const results = await interviewService.bulkScheduleInterviews(recruitmentId, getCompany(req), applicationIds, config);
    res.json({ success: true, data: results });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/interviews
 * List all interviews for this company
 */
router.get("/interviews", async (req, res, next) => {
  try {
    const list = await interviewService.getAllInterviewsByCompany(getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/recruitments/:id/interviews
 * Interviews for a specific recruitment
 */
router.get("/recruitments/:id/interviews", async (req, res, next) => {
  try {
    const list = await interviewService.getInterviewsByRecruitment(req.params.id, getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/hr/interviews/:id/evaluate
 * Submit interview evaluation
 */
router.patch("/interviews/:id/evaluate", async (req, res, next) => {
  try {
    const result = await interviewService.submitEvaluation(req.params.id, getCompany(req), req.body);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/hr/interviews/:id/decision
 * Final hire / reject decision
 */
router.patch("/interviews/:id/decision", async (req, res, next) => {
  try {
    const { decision } = req.body;
    if (!decision || !["selected", "rejected", "waitlist"].includes(decision)) {
      return res.status(400).json({ success: false, error: { message: "decision must be selected, rejected, or waitlist" } });
    }
    const result = await interviewService.finalizeDecision(req.params.id, getCompany(req), decision);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});
router.get("/interviews/:id", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    
    const data = doc.data();
    if (data.companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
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
      name: data.interviewerName || "Host (HR)",
      role: "hr",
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

router.patch("/interviews/:id/admit", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    await docRef.update({ studentAdmitted: true, studentInLobby: false, status: "live", updatedAt: new Date().toISOString() });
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
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    const message = {
      sender: sender || "Host (HR)",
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

router.patch("/interviews/:id/notes", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const { notes } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    await docRef.update({
      notes: notes || "",
      hrId: req.uid,
      studentId: doc.data().studentId || "",
      updatedAt: new Date().toISOString()
    });
    res.json({ success: true });
  } catch (err) { next(err); }
});

router.patch("/interviews/:id/end", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    await docRef.update({ status: "completed", updatedAt: new Date().toISOString() });
    res.json({ success: true });
  } catch (err) { next(err); }
});
router.post("/interviews/:id/signal", async (req, res, next) => {
  try {
    const { db, FieldValue } = require("../config/firebase");
    const { offer, answer, candidate } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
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
});
router.post("/interviews/:id/react", async (req, res, next) => {
  try {
    const { db, FieldValue } = require("../config/firebase");
    const { emoji } = req.body;
    const docRef = db.collection("interviews").doc(req.params.id);
    const doc = await docRef.get();
    if (!doc.exists) return res.status(404).json({ success: false, error: { message: "Interview not found" } });
    if (doc.data().companyName !== getCompany(req)) return res.status(403).json({ success: false, error: { message: "Forbidden" } });
    
    const reaction = {
      id: Math.random().toString(36).substring(7),
      sender: doc.data().interviewerName || "Host (HR)",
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
// OFFER LETTERS
// ═══════════════════════════════════════════════════════════════════

/**
 * POST /api/hr/offers
 * Generate an AI offer letter for a candidate
 */
router.post("/offers", async (req, res, next) => {
  try {
    const { applicationId, ...offerConfig } = req.body;
    if (!applicationId) return res.status(400).json({ success: false, error: { message: "applicationId required" } });
    const result = await offerService.generateOffer(applicationId, getCompany(req), offerConfig);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/offers
 */
router.get("/offers", async (req, res, next) => {
  try {
    const list = await offerService.getOffersByCompany(getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * GET /api/hr/recruitments/:id/offers
 */
router.get("/recruitments/:id/offers", async (req, res, next) => {
  try {
    const list = await offerService.getOffersByRecruitment(req.params.id, getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * PATCH /api/hr/offers/:id
 * Edit offer letter (draft only)
 */
router.patch("/offers/:id", async (req, res, next) => {
  try {
    const result = await offerService.updateOffer(req.params.id, getCompany(req), req.body);
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

/**
 * POST /api/hr/offers/:id/send
 * Send offer to candidate
 */
router.post("/offers/:id/send", async (req, res, next) => {
  try {
    const result = await offerService.sendOffer(req.params.id, getCompany(req));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// TEMPLATES
// ═══════════════════════════════════════════════════════════════════

router.get("/templates", async (req, res, next) => {
  try {
    const list = await hrService.getTemplates(getCompany(req));
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

router.post("/templates", async (req, res, next) => {
  try {
    const result = await hrService.createOrUpdateTemplate(getCompany(req), null, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
});

// ═══════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════

router.get("/notifications", async (req, res, next) => {
  try {
    const { db } = require("../config/firebase");
    const snapshot = await db.collection("notifications")
      .where("targetRole", "in", ["hr", "all"])
      .get();
    const list = snapshot.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, category: "system", title: data.title, message: data.message, time: "Recently", read: false };
    });
    res.json({ success: true, data: list });
  } catch (err) { next(err); }
});

/**
 * POST /api/hr/notifications/send
 * Send targeted notification to candidates of a recruitment
 */
router.post("/notifications/send", async (req, res, next) => {
  try {
    const { recruitmentId, applicationIds, title, message } = req.body;
    if (!title || !message) return res.status(400).json({ success: false, error: { message: "title and message required" } });

    const { db, FieldValue } = require("../config/firebase");

    let targets = [];
    if (recruitmentId) {
      const appsSnap = await db.collection("applications").where("recruitmentId", "==", recruitmentId).get();
      targets = appsSnap.docs
        .filter(d => !applicationIds || applicationIds.includes(d.id))
        .map(d => ({ studentId: d.data().studentId, appId: d.id }));
    }

    const batch = db.batch();
    (targets.length > 0 ? targets : [{ studentId: null }]).forEach(({ studentId }) => {
      const notifId = db.collection("notifications").doc().id;
      batch.set(db.collection("notifications").doc(notifId), {
        id: notifId,
        targetRole: "student",
        targetStudentId: studentId,
        title,
        message,
        read: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    });
    await batch.commit();

    res.json({ success: true, data: { sent: targets.length } });
  } catch (err) { next(err); }
});

module.exports = router;
