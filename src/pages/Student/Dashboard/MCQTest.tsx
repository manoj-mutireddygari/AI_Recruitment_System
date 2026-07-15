/**
 * MCQTest – Professional Proctored Assessment
 *
 * Features:
 *  - Loads real AI-generated questions from backend
 *  - Fullscreen enforcement with exit detection
 *  - Disable right-click, copy/paste/cut, dev tool shortcuts
 *  - Tab switch + window blur violation detection
 *  - Auto-submit after configurable violation threshold
 *  - 20-question palette, timer, flag, prev/next, auto-save every 30s
 *  - Server-side grading — student sees pending result
 *  - Theme Toggle support (Dark / Light)
 */

import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  AlertTriangle, Flag, ChevronLeft, ChevronRight,
  CheckSquare, Clock, ShieldAlert, Maximize, CheckCircle2, ShieldCheck, Lock, Activity,
  Sun, Moon
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface Question {
  id: number;
  question: string;
  options: string[];
  difficulty?: string;
  marks?: number;
  isFlagged: boolean;
  selectedOption: number | null;
}

interface AssessmentState {
  assessmentId: string;
  submissionId: string;
  applicationId: string;
  title: string;
  durationMinutes: number;
  maxViolations: number;
  questions: Question[];
}

const SANDBOX_QUESTIONS: Question[] = [
  { id: 1, question: "Which hook is used to perform side effects in a React functional component?", options: ["useState", "useEffect", "useContext", "useReducer"], selectedOption: null, isFlagged: false },
  { id: 2, question: "What is the correct way to pass a ref to a child component in React?", options: ["Pass as standard prop named 'ref'", "Use forwardRef API in the child component", "Refs cannot be passed to children", "Use key props to pass ref pointer"], selectedOption: null, isFlagged: false },
  { id: 3, question: "What does Big O O(log n) represent?", options: ["Linear time complexity", "Quadratic time", "Logarithmic — halves the problem each step", "Constant time"], selectedOption: null, isFlagged: false },
  { id: 4, question: "What is the primary purpose of a REST API?", options: ["Render HTML on the server", "Enable client-server HTTP communication", "Store data in a database", "Handle WebSocket connections"], selectedOption: null, isFlagged: false },
  { id: 5, question: "Which HTTP status code indicates a resource was successfully created?", options: ["200 OK", "201 Created", "204 No Content", "400 Bad Request"], selectedOption: null, isFlagged: false },
];

export default function MCQTest() {
  const navigate = useNavigate();
  const location = useLocation();
  const stateData = location.state as { assessmentId?: string; applicationId?: string; submissionId?: string; isSandbox?: boolean } | null;

  const isSandbox = stateData?.isSandbox || !stateData?.assessmentId;

  const [loadingAssessment, setLoadingAssessment] = useState(!isSandbox);
  const [loadError, setLoadError] = useState("");
  const [assessment, setAssessment] = useState<AssessmentState | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [testSubmitted, setTestSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showViolationModal, setShowViolationModal] = useState(false);
  const [violationMsg, setViolationMsg] = useState("");
  const [violationCount, setViolationCount] = useState(0);
  const [maxViolations, setMaxViolations] = useState(3);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"saved" | "saving" | "">("");
  const [result, setResult] = useState<{ score: number; maxScore: number; percentage: number; passed: boolean } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const submissionIdRef = useRef(stateData?.submissionId || "");
  const assessmentIdRef = useRef(stateData?.assessmentId || "");
  const applicationIdRef = useRef(stateData?.applicationId || "");
  const autoSaveIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── Theme configuration mapping ──────────────────────────────
  const theme = {
    bg: isDarkMode ? "#0f172a" : "#f8fafc",
    cardBg: isDarkMode ? "#1e293b" : "#ffffff",
    border: isDarkMode ? "#334155" : "#e2e8f0",
    textPrimary: isDarkMode ? "#f8fafc" : "#0f172a",
    textSecondary: isDarkMode ? "#94a3b8" : "#64748b",
    optBg: isDarkMode ? "#0f172a" : "#ffffff",
    optBorder: isDarkMode ? "#334155" : "#cbd5e1",
    barBg: isDarkMode ? "#1e293b" : "#ffffff",
    barBorder: isDarkMode ? "#1e293b" : "#e2e8f0"
  };

  const sessionStartedRef = useRef(false); // guard against double-mount (React Strict Mode)

  // ── Load Assessment ───────────────────────────────────────────

  useEffect(() => {
    if (isSandbox) {
      setQuestions(SANDBOX_QUESTIONS);
      setTimeLeft(10 * 60);
      setMaxViolations(3);
      return;
    }

    // Prevent double-invocation (React Strict Mode mounts twice in dev)
    if (sessionStartedRef.current) return;
    sessionStartedRef.current = true;

    const loadAssessment = async () => {
      try {
        setLoadingAssessment(true);
        let submissionId = submissionIdRef.current;
        let activeRemainingTime: number | null = null;

        if (!submissionId && assessmentIdRef.current && applicationIdRef.current) {
          const sessionRes = await apiClient.post("/student/submissions/start", {
            assessmentId: assessmentIdRef.current,
            applicationId: applicationIdRef.current,
          });
          submissionId = sessionRes.data.data.id;
          submissionIdRef.current = submissionId;
          const data = sessionRes.data.data;
          if (data.expiresAt) {
            activeRemainingTime = Math.max(0, Math.floor((new Date(data.expiresAt).getTime() - Date.now()) / 1000));
            setTimeLeft(activeRemainingTime);
          }
          if (data.answers) {
            setQuestions(prev => prev.map(q => ({
              ...q,
              selectedOption: data.answers[q.id] ?? data.answers[String(q.id)] ?? null,
            })));
          }
        }

        const res = await apiClient.get(
          `/student/assessments/${assessmentIdRef.current}?applicationId=${applicationIdRef.current}`
        );
        if (res.data?.success) {
          const a = res.data.data;
          const qs: Question[] = (a.questions || []).map((q: any) => ({
            ...q,
            selectedOption: null,
            isFlagged: false,
          }));
          setAssessment({
            assessmentId: assessmentIdRef.current,
            submissionId,
            applicationId: applicationIdRef.current,
            title: a.title,
            durationMinutes: a.durationMinutes,
            maxViolations: a.maxViolations || 3,
            questions: qs,
          });
          setQuestions(qs);
          
          // Only use full duration if we didn't calculate a remaining session time
          if (activeRemainingTime === null) {
            setTimeLeft(a.durationMinutes * 60);
          }
          setMaxViolations(a.maxViolations || 3);
        }
      } catch (err: any) {
        setLoadError(err.response?.data?.error?.message || "Failed to load assessment. It may not be available yet.");
      } finally {
        setLoadingAssessment(false);
      }
    };

    loadAssessment();
  }, [isSandbox]);

  // ── Timer ─────────────────────────────────────────────────────

  useEffect(() => {
    if (testSubmitted || loadingAssessment) return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [testSubmitted, loadingAssessment]);

  // ── Auto-save every 30 seconds ───────────────────────────────

  const saveProgress = useCallback(async () => {
    if (testSubmitted || !submissionIdRef.current || isSandbox) return;
    const answers: Record<number, number | null> = {};
    questions.forEach(q => { if (q.selectedOption !== null) answers[q.id] = q.selectedOption; });
    try {
      setAutoSaveStatus("saving");
      await apiClient.patch(`/student/submissions/${submissionIdRef.current}/progress`, { answers });
      setAutoSaveStatus("saved");
      setTimeout(() => setAutoSaveStatus(""), 2000);
    } catch { setAutoSaveStatus(""); }
  }, [questions, testSubmitted, isSandbox]);

  useEffect(() => {
    if (isSandbox || testSubmitted) return;
    autoSaveIntervalRef.current = setInterval(saveProgress, 30000);
    return () => { if (autoSaveIntervalRef.current) clearInterval(autoSaveIntervalRef.current); };
  }, [saveProgress, isSandbox, testSubmitted]);

  // ── Anti-cheat: Fullscreen ────────────────────────────────────

  const enterFullscreen = () => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
    setIsFullscreen(true);
  };

  useEffect(() => {
    const onFSChange = () => {
      const isFS = !!document.fullscreenElement;
      setIsFullscreen(isFS);
      if (!isFS && !testSubmitted) {
        triggerViolation("fullscreen_exit", "⚠️ Fullscreen exited. Return to fullscreen immediately. Repeated violations may result in auto-submission.");
      }
    };
    document.addEventListener("fullscreenchange", onFSChange);
    return () => document.removeEventListener("fullscreenchange", onFSChange);
  }, [testSubmitted]);

  // ── Anti-cheat: Tab switch ────────────────────────────────────

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && !testSubmitted) {
        triggerViolation("tab_switch", "🚫 Tab switch detected. Switching tabs during this proctored assessment is a violation.");
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [testSubmitted]);

  // ── Anti-cheat: Window blur ───────────────────────────────────

  useEffect(() => {
    const onBlur = () => {
      if (!testSubmitted) {
        triggerViolation("window_blur", "⚠️ Focus lost. Leaving the assessment window is monitored.");
      }
    };
    window.addEventListener("blur", onBlur);
    return () => window.removeEventListener("blur", onBlur);
  }, [testSubmitted]);

  // ── Anti-cheat: Disable right-click ──────────────────────────

  useEffect(() => {
    const prevent = (e: Event) => { e.preventDefault(); };
    const preventKeys = (e: KeyboardEvent) => {
      if (e.key === "F12" ||
          (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J" || e.key === "C")) ||
          (e.metaKey && e.altKey && (e.key === "i" || e.key === "j" || e.key === "c")) ||
          (e.ctrlKey && (e.key === "u" || e.key === "s" || e.key === "p")) ||
          (e.metaKey && (e.key === "u" || e.key === "s" || e.key === "p"))) {
        e.preventDefault();
        triggerViolation("devtool_key", "🚫 Developer shortcut keys or saving features are blocked.");
      }
    };

    if (!testSubmitted) {
      document.addEventListener("contextmenu", prevent);
      document.addEventListener("keydown", preventKeys);
    }
    return () => {
      document.removeEventListener("contextmenu", prevent);
      document.removeEventListener("keydown", preventKeys);
    };
  }, [testSubmitted]);

  // ── Anti-cheat: Disable copy/paste/cut ───────────────────────

  useEffect(() => {
    const blockClipboard = (e: ClipboardEvent) => {
      if (!testSubmitted) {
        e.preventDefault();
        triggerViolation("clipboard_attempt", "🚫 Copy/paste/cut is disabled during the assessment.");
      }
    };
    document.addEventListener("copy", blockClipboard);
    document.addEventListener("paste", blockClipboard);
    document.addEventListener("cut", blockClipboard);
    return () => {
      document.removeEventListener("copy", blockClipboard);
      document.removeEventListener("paste", blockClipboard);
      document.removeEventListener("cut", blockClipboard);
    };
  }, [testSubmitted]);

  // ── Violation Handler ─────────────────────────────────────────

  const triggerViolation = async (type: string, message: string) => {
    if (testSubmitted) return;

    const newCount = violationCount + 1;
    setViolationCount(newCount);
    setViolationMsg(`${message}\n\nViolation ${newCount} of ${maxViolations}. After ${maxViolations} violations, your assessment will be automatically submitted.`);
    setShowViolationModal(true);

    if (submissionIdRef.current && !isSandbox) {
      try {
        const res = await apiClient.post(`/student/submissions/${submissionIdRef.current}/violation`, { type });
        if (res.data?.data?.autoSubmitted) {
          setShowViolationModal(false);
          handleAutoSubmit();
        }
      } catch { /* silently fail */ }
    }

    if (newCount >= maxViolations) {
      setTimeout(() => {
        setShowViolationModal(false);
        handleAutoSubmit();
      }, 3000);
    }
  };

  // ── Submit Handlers ───────────────────────────────────────────

  const getAnswers = () => {
    const answers: Record<number, number> = {};
    questions.forEach(q => { if (q.selectedOption !== null) answers[q.id] = q.selectedOption; });
    return answers;
  };

  const handleAutoSubmit = useCallback(() => {
    if (testSubmitted) return;
    handleSubmitTest(true);
  }, [testSubmitted]);

  const handleSubmitTest = async (auto = false) => {
    if (testSubmitted || submitting) return;
    setShowSubmitConfirm(false);
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      if (!isSandbox && submissionIdRef.current) {
        const answers = getAnswers();
        const res = await apiClient.post(`/student/submissions/${submissionIdRef.current}/submit-mcq`, { answers });
        if (res.data?.success) {
          setResult(res.data.data);
        }
      }
    } catch (err) {
      console.error("Submit error:", err);
    } finally {
      setTestSubmitted(true);
      setSubmitting(false);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const currentQuestion = questions[currentIdx];
  const totalQuestions = questions.length;
  const answeredCount = questions.filter(q => q.selectedOption !== null).length;
  const isUrgent = timeLeft < 300;

  // ── Loading / Error states ────────────────────────────────────

  if (loadingAssessment) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", gap: 16 }}>
        <div className="auth-loading-spinner" />
        <p style={{ color: "#94a3b8", fontSize: 13 }}>Loading your assessment configurations...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "40px 24px", maxWidth: 440, width: "100%", textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(239,68,68,0.1)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <ShieldAlert size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#f8fafc", margin: "0 0 10px 0" }}>Assessment Unavailable</h2>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>{loadError}</p>
          <button onClick={() => navigate("/student/assessments")} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ width: "100%" }}>
            Return to Assessments Hub
          </button>
        </div>
      </div>
    );
  }

  // ── Fullscreen prompt ─────────────────────────────────────────

  if (!isFullscreen && !testSubmitted && questions.length > 0) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "40px 32px", maxWidth: 520, width: "100%", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: 14, background: "rgba(37,99,235,0.1)", color: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <Maximize size={30} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 8px 0" }}>Enter Fullscreen to Begin</h2>
          <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>
            This is an enterprise-grade proctored assessment. You must remain in fullscreen mode throughout the duration of the test.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, background: "#0f172a", padding: 16, borderRadius: 10, border: "1px solid #334155", textAlign: "left", marginBottom: 24 }}>
            {[
              "Tab switching and window blurring are monitored",
              "Copy, paste, and right-click are strictly disabled",
              `Exceeding ${maxViolations} violations will trigger auto-submission`,
              "Browser controls & developer shortcut keys are restricted"
            ].map(r => (
              <div key={r} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, color: "#cbd5e1" }}>
                <ShieldAlert size={13} style={{ color: "#f59e0b", flexShrink: 0 }} />
                <span>{r}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={enterFullscreen} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center", gap: 8, height: 44, fontSize: 14 }}>
              <Maximize size={15} /> Enter Fullscreen & Start
            </button>
            <button onClick={() => navigate(-1)} style={{ background: "none", border: "none", color: "#64748b", fontSize: 12, cursor: "pointer", marginTop: 4, fontWeight: 500 }}>
              Cancel and Return
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Submitted State ───────────────────────────────────────────

  if (testSubmitted) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "#0f172a", padding: 20 }}>
        <div style={{ background: "#1e293b", borderRadius: 16, border: "1px solid #334155", padding: "48px 32px", maxWidth: 500, width: "100%", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(16,185,129,0.1)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px auto" }}>
            <CheckCircle2 size={32} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: "#f8fafc", margin: "0 0 12px 0" }}>Assessment Submitted</h2>

          {result ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>Your answers have been graded successfully.</p>
              <div style={{ fontSize: 44, fontWeight: 900, color: result.passed ? "#10b981" : "#ef4444", marginBottom: 8, letterSpacing: "-0.02em" }}>
                {result.percentage}%
              </div>
              <div style={{ fontSize: 13, color: "#cbd5e1", fontWeight: 700, marginBottom: 20 }}>
                Score: {result.score} / {result.maxScore} marks · {result.passed ? "✓ Passed" : "✗ Below Pass Mark"}
              </div>
              <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>
                {result.passed
                  ? "Congratulations! You have cleared this round. The HR team has been notified and will publish results shortly."
                  : "Your submission has been recorded. Results will be published by the recruitment team shortly."}
              </p>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "#94a3b8", lineHeight: 1.6, margin: "0 0 24px 0" }}>
              {isSandbox
                ? "Your practice sandbox session is complete. You can now return to the Dashboard."
                : "Your responses have been successfully submitted to the server. Results will be visible in the results tab once published by HR."}
            </p>
          )}

          <button onClick={() => navigate("/student/assessments")} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center" }}>
            Back to Assessments
          </button>
        </div>
      </div>
    );
  }

  if (questions.length === 0) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: theme.bg, color: theme.textPrimary, userSelect: "none", overflow: "hidden", transition: "all 0.2s ease" }}>
      {/* Top Header Bar */}
      <div style={{ height: 64, borderBottom: `1px solid ${theme.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: theme.barBg, transition: "all 0.2s ease", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(59,130,246,0.1)", color: "#3b82f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 800, color: theme.textPrimary, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              {isSandbox ? "Practice Mode" : "Elevate Proctored Exam"}
            </div>
            <div style={{ fontSize: 11, color: theme.textSecondary, marginTop: 1 }}>
              {assessment?.title || "Round 1 Multiple Choice Assessment"}
            </div>
          </div>
        </div>

        {/* Dynamic Timer */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: isUrgent ? "rgba(239,68,68,0.15)" : (isDarkMode ? "#0f172a" : "#f1f5f9"),
          border: `1px solid ${isUrgent ? "#ef4444" : theme.border}`,
          color: isUrgent ? "#ef4444" : theme.textPrimary,
          padding: "6px 16px", borderRadius: 8, fontWeight: 700
        }}>
          <Clock size={14} className={isUrgent ? "pulse" : ""} />
          <span style={{ fontFamily: "monospace", fontSize: 14 }}>{formatTime(timeLeft)}</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {autoSaveStatus && (
            <span style={{ fontSize: 11, color: autoSaveStatus === "saved" ? "#10b981" : theme.textSecondary }}>
              {autoSaveStatus === "saving" ? "Saving..." : "✓ Autosaved"}
            </span>
          )}
          
          {/* Theme Toggle Button */}
          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="sd-btn sd-btn-secondary sd-btn-sm"
            style={{ padding: 8, minWidth: "auto", display: "flex", alignItems: "center", justifyContent: "center", color: theme.textSecondary, borderColor: theme.border, background: "none" }}
            title="Toggle theme"
          >
            {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            onClick={() => setShowSubmitConfirm(true)}
            className="sd-btn sd-btn-primary sd-btn-sm"
            style={{ background: "#10b981", borderColor: "#10b981" }}
          >
            Submit Exam
          </button>
        </div>
      </div>

      {/* Progress Line */}
      <div style={{ height: 3, background: theme.border, width: "100%" }}>
        <div style={{ height: "100%", width: `${(answeredCount / totalQuestions) * 100}%`, background: "#3b82f6", transition: "width 0.3s ease" }} />
      </div>

      {/* Main Body Layout */}
      <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 280px", overflow: "hidden", background: theme.bg }}>
        
        {/* Left Side Question Panel */}
        <div style={{ padding: 24, overflowY: "auto", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
          <div style={{ background: theme.cardBg, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 24, minHeight: 340 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 11, color: theme.textSecondary, fontWeight: 700, letterSpacing: "0.05em" }}>
                QUESTION {currentIdx + 1} OF {totalQuestions}
              </span>
              {currentQuestion?.difficulty && (
                <span style={{
                  fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                  color: currentQuestion.difficulty === "easy" ? "#10b981" : currentQuestion.difficulty === "medium" ? "#f59e0b" : "#ef4444",
                  background: isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(15,23,42,0.04)", padding: "3px 8px", borderRadius: 4, border: `1px solid ${theme.border}`
                }}>
                  {currentQuestion.difficulty} · {currentQuestion.marks || 1} Pt{currentQuestion.marks !== 1 ? "s" : ""}
                </span>
              )}
            </div>

            <h2 style={{ fontSize: 16, fontWeight: 700, color: theme.textPrimary, lineHeight: 1.6, margin: "0 0 28px 0" }}>
              {currentQuestion?.question}
            </h2>

            {/* Options grid */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {currentQuestion?.options?.map((option, idx) => {
                const isSelected = currentQuestion.selectedOption === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      const updated = [...questions];
                      updated[currentIdx] = { ...updated[currentIdx], selectedOption: idx };
                      setQuestions(updated);
                    }}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, padding: "14px 18px",
                      background: isSelected ? "rgba(59,130,246,0.15)" : theme.optBg,
                      border: `1px solid ${isSelected ? "#3b82f6" : theme.optBorder}`,
                      borderRadius: 8, cursor: "pointer", transition: "all 0.15s ease"
                    }}
                  >
                    <div style={{
                      width: 24, height: 24, borderRadius: "50%",
                      background: isSelected ? "#3b82f6" : (isDarkMode ? "#1e293b" : "#f1f5f9"),
                      color: isSelected ? "#fff" : theme.textSecondary,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 700, flexShrink: 0
                    }}>
                      {String.fromCharCode(65 + idx)}
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 500, color: isSelected ? theme.textPrimary : (isDarkMode ? "#cbd5e1" : "#334155") }}>{option}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Controls */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24 }}>
            <button
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx(prev => prev - 1)}
              className="sd-btn sd-btn-secondary"
              style={{ gap: 6, opacity: currentIdx === 0 ? 0.4 : 1, cursor: currentIdx === 0 ? "not-allowed" : "pointer", color: theme.textPrimary, borderColor: theme.border }}
            >
              <ChevronLeft size={14} /> Previous
            </button>

            <button
              onClick={() => {
                const updated = [...questions];
                updated[currentIdx] = { ...updated[currentIdx], isFlagged: !updated[currentIdx].isFlagged };
                setQuestions(updated);
              }}
              className="sd-btn sd-btn-secondary"
              style={{ gap: 6, color: currentQuestion?.isFlagged ? "#c084fc" : theme.textSecondary, borderColor: theme.border }}
            >
              <Flag size={14} fill={currentQuestion?.isFlagged ? "currentColor" : "none"} />
              {currentQuestion?.isFlagged ? "Flagged for Review" : "Flag for Review"}
            </button>

            <button
              onClick={() => currentIdx < totalQuestions - 1 ? setCurrentIdx(prev => prev + 1) : setShowSubmitConfirm(true)}
              className="sd-btn sd-btn-primary"
              style={{ gap: 6 }}
            >
              {currentIdx === totalQuestions - 1 ? "Review & Submit" : "Next"} <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Right Side Control Panel */}
        <div style={{ background: theme.barBg, borderLeft: `1px solid ${theme.border}`, padding: 20, display: "flex", flexDirection: "column", justifyContent: "space-between", overflowY: "auto" }}>
          <div>
            <h3 style={{ fontSize: 13, fontWeight: 800, color: theme.textPrimary, margin: "0 0 16px 0", letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Question Palette
            </h3>
            
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIdx;
                const isAnswered = q.selectedOption !== null;
                const isFlagged = q.isFlagged;

                let bg = isDarkMode ? "#0f172a" : "#f1f5f9";
                let border = `1px solid ${theme.border}`;
                let color = theme.textSecondary;

                if (isAnswered) {
                  bg = "#3b82f6";
                  border = "1px solid #3b82f6";
                  color = "#fff";
                }
                if (isFlagged) {
                  bg = "#a855f7";
                  border = "1px solid #a855f7";
                  color = "#fff";
                }
                if (isCurrent) {
                  border = "2px solid #60a5fa";
                  if (!isAnswered && !isFlagged) color = "#60a5fa";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    style={{
                      aspectRatio: "1", borderRadius: 8, background: bg, border, color,
                      fontWeight: 700, fontSize: 12.5, display: "flex", alignItems: "center",
                      justifyContent: "center", cursor: "pointer", transition: "all 0.15s ease"
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 10, borderTop: `1px solid ${theme.border}`, paddingTop: 16 }}>
              {[
                { bg: "#3b82f6", label: `Answered (${answeredCount})` },
                { bg: "#a855f7", label: "Flagged for Review" },
                { bg: isDarkMode ? "#0f172a" : "#f1f5f9", border: `1px solid ${theme.border}`, label: `Unanswered (${totalQuestions - answeredCount})` },
              ].map(l => (
                <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: theme.textPrimary }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: l.bg, border: l.border }} />
                  <span>{l.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Proctor Status */}
          <div style={{ borderTop: `1px solid ${theme.border}`, paddingTop: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 800, color: theme.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 10 }}>
              Proctor Monitoring
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12, color: theme.textPrimary }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }} />
              <span>Full-screen active</span>
            </div>
            {violationCount > 0 && (
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 8, fontSize: 12, color: "#ef4444", fontWeight: 700 }}>
                <AlertTriangle size={12} /> {violationCount} Violation{violationCount !== 1 ? "s" : ""} logged
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Violation Warning Modal */}
      {showViolationModal && (
        <div className="sd-modal-overlay">
          <div className="sd-modal" style={{ maxWidth: 440, borderColor: "#ef4444", background: theme.cardBg }}>
            <div className="sd-modal-header" style={{ borderBottom: "none" }}>
              <div className="sd-modal-icon" style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444" }}>
                <ShieldAlert size={20} />
              </div>
              <div>
                <div className="sd-modal-title" style={{ color: "#ef4444" }}>Proctor Violation Logged</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p style={{ fontSize: 13, color: theme.textPrimary, lineHeight: 1.6, whiteSpace: "pre-line", margin: 0 }}>
                {violationMsg}
              </p>
            </div>
            <div className="sd-modal-footer">
              <button
                onClick={() => { setShowViolationModal(false); enterFullscreen(); }}
                className="sd-btn"
                style={{ background: "#ef4444", color: "#fff", border: "none", width: "100%", justifyContent: "center" }}
              >
                Acknowledge & Resume Assessment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirm Modal */}
      {showSubmitConfirm && (
        <div className="sd-modal-overlay">
          <div className="sd-modal" style={{ maxWidth: 420, background: theme.cardBg }}>
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981" }}>
                <CheckSquare size={20} />
              </div>
              <div>
                <div className="sd-modal-title" style={{ color: theme.textPrimary }}>Confirm Submission</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 1.5, margin: 0 }}>
                You have completed <strong>{answeredCount}</strong> of <strong>{totalQuestions}</strong> questions.
                {totalQuestions - answeredCount > 0 && (
                  <><br /><strong style={{ color: "#f59e0b" }}>{totalQuestions - answeredCount} questions are still unanswered.</strong></>
                )}
                <br /><br />
                Once submitted, you cannot return to edit your answers.
              </p>
            </div>
            <div className="sd-modal-footer">
              <button onClick={() => setShowSubmitConfirm(false)} className="sd-btn sd-btn-secondary">
                Cancel
              </button>
              <button onClick={() => handleSubmitTest(false)} disabled={submitting} className="sd-btn sd-btn-primary" style={{ background: "#10b981", borderColor: "#10b981" }}>
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
