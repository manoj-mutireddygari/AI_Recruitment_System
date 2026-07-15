import { useState, useRef, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import {
  ArrowLeft, Briefcase, Users, FileText, Code, MessageSquare,
  Gift, GitBranch, Settings, LayoutGrid, Search, X, Filter,
  Plus, RefreshCw, Download, Check, Star, ChevronDown,
  Clock, Calendar, MapPin, Mail, Phone, Play, Pause,
  AlertTriangle, Eye, Edit3, Trash2, Copy, Send,
  BarChart2, CheckCircle, XCircle, ArrowRight, Zap, Bot,
  MoreHorizontal, User, Building2, Tag, Upload, StopCircle,
  Award, ThumbsUp, ThumbsDown, Video, Link2, ChevronRight,
  ChevronLeft, RotateCcw, Shield, Flag, Sparkles
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

type WorkspaceTab =
  | "overview" | "applications" | "screening"
  | "round1" | "round2" | "round3"
  | "offers" | "timeline" | "settings";

const WS_TABS: { key: WorkspaceTab; label: string; icon: React.ComponentType<any> }[] = [
  { key: "overview",      label: "Overview",           icon: LayoutGrid    },
  { key: "applications",  label: "Applications",        icon: Users         },
  { key: "screening",     label: "Resume Screening",    icon: FileText      },
  { key: "round1",        label: "Round 1 – MCQ",       icon: CheckCircle   },
  { key: "round2",        label: "Round 2 – Coding",    icon: Code          },
  { key: "round3",        label: "Round 3 – Interview", icon: MessageSquare },
  { key: "offers",        label: "Offers",              icon: Gift          },
  { key: "settings",      label: "Settings",            icon: Settings      },
];

// ── Question Preview Card ─────────────────────────────────────────
function MCQQuestionCard({
  question, index, onEdit, onRemove, onRegenerate
}: {
  question: any; index: number;
  onEdit: (i: number, q: any) => void;
  onRemove: (i: number) => void;
  onRegenerate?: (i: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(question);

  const save = () => { onEdit(index, draft); setEditing(false); };

  const diffColor: Record<string, string> = { easy: "#16a34a", medium: "#d97706", hard: "#dc2626" };

  if (editing) {
    return (
      <div className="hr-card" style={{ border: "2px solid var(--hr-blue)", padding: 16, gap: 10, display: "flex", flexDirection: "column", flexShrink: 0 }}>
        <textarea className="hr-textarea" value={draft.question} onChange={e => setDraft((p: any) => ({ ...p, question: e.target.value }))} rows={2} />
        {draft.options?.map((opt: string, oi: number) => (
          <div key={oi} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: draft.correctIndex === oi ? "var(--hr-green)" : "var(--hr-border)", color: draft.correctIndex === oi ? "#fff" : "var(--hr-slate)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, cursor: "pointer", flexShrink: 0 }} onClick={() => setDraft((p: any) => ({ ...p, correctIndex: oi }))}>
              {String.fromCharCode(65 + oi)}
            </div>
            <input className="hr-input" style={{ flex: 1, padding: "4px 8px", fontSize: 12 }} value={opt} onChange={e => setDraft((p: any) => { const o = [...p.options]; o[oi] = e.target.value; return { ...p, options: o }; })} />
          </div>
        ))}
        <div style={{ display: "flex", gap: 8 }}>
          <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={save}>Save</button>
          <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setEditing(false)}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="hr-card" style={{ padding: "12px 14px", gap: 0, flexShrink: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--hr-slate)", background: "rgba(15,23,42,0.04)", padding: "2px 7px", borderRadius: 4 }}>Q{index + 1}</span>
            <span style={{ fontSize: 10, fontWeight: 700, color: diffColor[question.difficulty] || "var(--hr-slate)", background: `${diffColor[question.difficulty]}15`, padding: "2px 7px", borderRadius: 4, textTransform: "uppercase" }}>{question.difficulty}</span>
            <span style={{ fontSize: 10, color: "var(--hr-slate)" }}>{question.marks} mark{question.marks !== 1 ? "s" : ""}</span>
          </div>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--hr-ink)", margin: "0 0 8px 0", lineHeight: 1.5 }}>{question.question}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 12px" }}>
            {question.options?.map((opt: string, oi: number) => (
              <div key={oi} style={{ fontSize: 12, color: oi === question.correctIndex ? "#16a34a" : "var(--hr-muted)", display: "flex", gap: 6, alignItems: "center" }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, background: oi === question.correctIndex ? "#16a34a" : "rgba(15,23,42,0.06)", color: oi === question.correctIndex ? "#fff" : "var(--hr-slate)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, flexShrink: 0 }}>{String.fromCharCode(65 + oi)}</span>
                {opt}
              </div>
            ))}
          </div>
          {question.explanation && (
            <p style={{ fontSize: 11, color: "var(--hr-slate)", marginTop: 8, fontStyle: "italic", background: "rgba(16,185,129,0.05)", padding: "4px 8px", borderRadius: 6, borderLeft: "3px solid #16a34a" }}>{question.explanation}</p>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
          <button className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "4px 8px" }} onClick={() => setEditing(true)} title="Edit question"><Edit3 size={12} /></button>
          {onRegenerate && <button className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "4px 8px" }} onClick={() => onRegenerate(index)} title="Regenerate this question"><RotateCcw size={12} /></button>}
          <button className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "4px 8px", color: "#dc2626" }} onClick={() => onRemove(index)} title="Remove question"><Trash2 size={12} /></button>
        </div>
      </div>
    </div>
  );
}

// ── Coding Question Card ──────────────────────────────────────────
function CodingQuestionCard({ question, index, onRemove }: { question: any; index: number; onRemove: (i: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const diffColor: Record<string, string> = { Easy: "#16a34a", Medium: "#d97706", Hard: "#dc2626" };

  return (
    <div className="hr-card" style={{ padding: "12px 14px", gap: 0, flexShrink: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flex: 1 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "var(--hr-slate)", background: "rgba(15,23,42,0.04)", padding: "2px 7px", borderRadius: 4 }}>P{index + 1}</span>
          <span style={{ fontSize: 10, fontWeight: 700, color: diffColor[question.difficulty] || "var(--hr-slate)", background: `${diffColor[question.difficulty]}15`, padding: "2px 7px", borderRadius: 4 }}>{question.difficulty}</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)" }}>{question.title}</span>
          <span style={{ fontSize: 11, color: "var(--hr-slate)" }}>{question.marks} marks</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          <button className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "4px 8px" }} onClick={() => setExpanded(!expanded)}>{expanded ? <ChevronRight size={12} /> : <ChevronDown size={12} />}</button>
          <button className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "4px 8px", color: "#dc2626" }} onClick={() => onRemove(index)}><Trash2 size={12} /></button>
        </div>
      </div>
      {expanded && (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid var(--hr-border)" }}>
          <p style={{ fontSize: 12, color: "var(--hr-muted)", lineHeight: 1.6 }}>{question.description}</p>
          <div style={{ marginTop: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "var(--hr-slate)", textTransform: "uppercase" }}>Test Cases ({question.testCases?.length || 0})</span>
            {question.testCases?.slice(0, 2).map((tc: any, ti: number) => (
              <div key={ti} style={{ fontSize: 11, fontFamily: "monospace", background: "rgba(15,23,42,0.03)", padding: "6px 8px", borderRadius: 6, marginTop: 4 }}>
                <span style={{ color: "var(--hr-slate)" }}>Input:</span> {tc.input} → <span style={{ color: "var(--hr-slate)" }}>Output:</span> {tc.expectedOutput}
                {tc.isHidden && <span style={{ marginLeft: 8, color: "#d97706", fontSize: 10 }}>● Hidden</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Rating Stars ──────────────────────────────────────────────────
function RatingStars({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--hr-border)" }}>
      <span style={{ fontSize: 13, color: "var(--hr-muted)" }}>{label}</span>
      <div style={{ display: "flex", gap: 4 }}>
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} onClick={() => onChange(n)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
            <Star size={16} fill={n <= value ? "#f59e0b" : "none"} color={n <= value ? "#f59e0b" : "#cbd5e1"} />
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════

export default function RecruitmentWorkspace() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("overview");
  const [recruitment, setRecruitment] = useState<any>(null);
  const [applicants, setApplicants] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({ total: 0, screening: 0, mcq: 0, coding: 0, interview: 0, offered: 0, hired: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  // Drawer state
  const [noteContent, setNoteContent] = useState("");
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [drawer, setDrawer] = useState(false);
  const [updatingStage, setUpdatingStage] = useState(false);
  const [savingNote, setSavingNote] = useState(false);

  // Round 1 state
  const [r1Assessment, setR1Assessment] = useState<any>(null);
  const [r1Questions, setR1Questions] = useState<any[]>([]);
  const [r1Generating, setR1Generating] = useState(false);
  const [r1Saving, setR1Saving] = useState(false);
  const [r1Starting, setR1Starting] = useState(false);
  const [r1Results, setR1Results] = useState<any[]>([]);
  const [r1Config, setR1Config] = useState({ startTime: "", endTime: "", durationMinutes: 20, passMarks: 60, lateEntryAllowed: false, maxViolations: 3 });
  const [r1QuestionCount, setR1QuestionCount] = useState(20);
  const [r1TargetAll, setR1TargetAll] = useState(true);
  const [r1SelectedCandidates, setR1SelectedCandidates] = useState<string[]>([]);
  const [showR1QuestionsList, setShowR1QuestionsList] = useState(false);
  const [showR2QuestionsList, setShowR2QuestionsList] = useState(false);
  const [showR1ConfigModal, setShowR1ConfigModal] = useState(false);
  const [showR2ConfigModal, setShowR2ConfigModal] = useState(false);
  const [showR3ConfigModal, setShowR3ConfigModal] = useState(false);
  const [showR1Results, setShowR1Results] = useState(false);
  const [showR2Results, setShowR2Results] = useState(false);
  // Bulk advance state
  const [r1AdvanceSelected, setR1AdvanceSelected] = useState<string[]>([]);
  const [r2AdvanceSelected, setR2AdvanceSelected] = useState<string[]>([]);
  const [advancingR1, setAdvancingR1] = useState(false);
  const [advancingR2, setAdvancingR2] = useState(false);

  // Round 2 state
  const [r2Assessment, setR2Assessment] = useState<any>(null);
  const [r2Questions, setR2Questions] = useState<any[]>([]);
  const [r2TargetAll, setR2TargetAll] = useState(true);
  const [r2SelectedCandidates, setR2SelectedCandidates] = useState<string[]>([]);
  const [r2Generating, setR2Generating] = useState(false);
  const [r2Saving, setR2Saving] = useState(false);
  const [r2Starting, setR2Starting] = useState(false);
  const [r2Results, setR2Results] = useState<any[]>([]);
  const [r2Config, setR2Config] = useState({ startTime: "", endTime: "", durationMinutes: 90, passMarks: 60, lateEntryAllowed: false });
  const [r2QuestionCount, setR2QuestionCount] = useState(3);

  const handleShareResult = async (appId: string, round: "round1" | "round2" | "round3") => {
    try {
      await apiClient.patch(`/hr/applications/${appId}/share-result`, { round });
      setApplicants(prev => prev.map(a => {
        if (a.id === appId) {
          if (round === "round1") return { ...a, mcqShared: true };
          if (round === "round2") return { ...a, codingShared: true };
          if (round === "round3") return { ...a, interviewShared: true };
        }
        return a;
      }));
      showCustomAlert("Assessment score shared successfully with the candidate.");
    } catch (err: any) {
      showCustomAlert("Failed to share result");
    }
  };

  // Round 3 state
  const [interviews, setInterviews] = useState<any[]>([]);
  const [scheduleForm, setScheduleForm] = useState({ scheduledAt: "", durationMinutes: 60, meetingLink: "", interviewerName: "", platform: "Google Meet", notes: "" });
  const [selectedInterviewCandidates, setSelectedInterviewCandidates] = useState<string[]>([]);
  const [schedulingInterview, setSchedulingInterview] = useState(false);
  const [evaluatingInterview, setEvaluatingInterview] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState({ communication: 3, technical: 3, problemSolving: 3, confidence: 3, leadership: 3, overall: 3, recommendation: "", notes: "" });
  const [expandedNotes, setExpandedNotes] = useState<Set<string>>(new Set());
  const [confirmDialog, setConfirmDialog] = useState<{ message: string; onConfirm: () => void } | null>(null);
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const showCustomAlert = (msg: string) => setAlertMessage(msg);

  // Offers state
  const [offers, setOffers] = useState<any[]>([]);
  const [selectedOfferCandidate, setSelectedOfferCandidate] = useState("");
  const [offerConfig, setOfferConfig] = useState({ salary: "", startDate: "", benefits: [] as string[], notes: "" });
  const [generatingOffer, setGeneratingOffer] = useState(false);

  // Settings state
  const [wsTitle, setWsTitle] = useState("");
  const [wsStatus, setWsStatus] = useState("active");
  const [savingSettings, setSavingSettings] = useState(false);

  const fetchWorkspace = useCallback(async () => {
    try {
      const response = await apiClient.get(`/hr/recruitments/${id}/workspace`);
      if (response.data?.success) {
        const d = response.data.data;
        setRecruitment(d.recruitment);
        setApplicants(d.applicants || []);
        setStats(d.stats || {});
        setWsTitle(d.recruitment.title || "");
        setWsStatus(d.recruitment.status || "active");
      }
    } catch (err) {
      console.error("Failed to fetch workspace:", err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchRoundData = useCallback(async () => {
    try {
      // Round 1 assessment + results
      const r1Res = await apiClient.get(`/hr/recruitments/${id}/assessments/round1`).catch(() => null);
      if (r1Res?.data?.success && r1Res.data.data) {
        const assess = r1Res.data.data;
        setR1Assessment(assess);
        setR1Questions(assess.questions || []);
        // Sync r1Config from server so passMarks / timing are accurate
        setR1Config(p => ({
          ...p,
          startTime: assess.startTime || "",
          endTime: assess.endTime || "",
          durationMinutes: assess.durationMinutes ?? p.durationMinutes,
          passMarks: assess.passMarks ?? p.passMarks,
          maxViolations: assess.maxViolations ?? p.maxViolations,
        }));
        // Fetch results if assessment exists
        const resultsRes = await apiClient.get(`/hr/assessments/${assess.id}/results`).catch(() => null);
        if (resultsRes?.data?.success) setR1Results(resultsRes.data.data || []);
      }
      // Round 2
      const r2Res = await apiClient.get(`/hr/recruitments/${id}/assessments/round2`).catch(() => null);
      if (r2Res?.data?.success && r2Res.data.data) {
        const assess = r2Res.data.data;
        setR2Assessment(assess);
        setR2Questions(assess.questions || []);
        // Sync r2Config from server
        setR2Config(p => ({
          ...p,
          startTime: assess.startTime || "",
          endTime: assess.endTime || "",
          durationMinutes: assess.durationMinutes ?? p.durationMinutes,
          passMarks: assess.passMarks ?? p.passMarks,
        }));
        const resultsRes = await apiClient.get(`/hr/assessments/${assess.id}/results`).catch(() => null);
        if (resultsRes?.data?.success) setR2Results(resultsRes.data.data || []);
      }
      // Round 3 interviews
      const interviewRes = await apiClient.get(`/hr/recruitments/${id}/interviews`).catch(() => null);
      if (interviewRes?.data?.success) setInterviews(interviewRes.data.data || []);
      // Offers
      const offerRes = await apiClient.get(`/hr/recruitments/${id}/offers`).catch(() => null);
      if (offerRes?.data?.success) setOffers(offerRes.data.data || []);
    } catch (err) {
      console.error("Failed to fetch round data:", err);
    }
  }, [id]);

  useEffect(() => { fetchWorkspace(); }, [fetchWorkspace]);
  useEffect(() => { if (!loading) fetchRoundData(); }, [loading, fetchRoundData]);
  useEffect(() => {
    gsap.fromTo(".hr-workspace-content", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" });
  }, [activeTab]);

  // ── Auto-end assessments when endTime passes ──────────────────
  useEffect(() => {
    const checkAndAutoEnd = async () => {
      const now = Date.now();
      const tryEnd = async (assess: any) => {
        if (!assess || assess.status !== "active") return;
        if (!assess.endTime) return;
        if (now > new Date(assess.endTime).getTime()) {
          try {
            await apiClient.post(`/hr/assessments/${assess.id}/end`);
            fetchRoundData();
          } catch { /* silently fail — may already be ended */ }
        }
      };
      await tryEnd(r1Assessment);
      await tryEnd(r2Assessment);
    };
    checkAndAutoEnd();
    const intervalId = setInterval(checkAndAutoEnd, 30000);
    return () => clearInterval(intervalId);
  }, [r1Assessment, r2Assessment, fetchRoundData]);

  // ── Handlers ───────────────────────────────────────────────────

  const handleUpdateStage = async (appId: string, status: string, stageLabel: string) => {
    setUpdatingStage(true);
    try {
      await apiClient.patch(`/hr/applications/${appId}/stage`, { status, stageLabel });
      setDrawer(false);
      fetchWorkspace();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to update stage");
    } finally { setUpdatingStage(false); }
  };

  // Bulk stage update — no side effects (no drawer close, batch safe)
  const bulkUpdateStage = async (appIds: string[], status: string, stageLabel: string) => {
    await Promise.all(
      appIds.map(appId =>
        apiClient.patch(`/hr/applications/${appId}/stage`, { status, stageLabel }).catch(() => null)
      )
    );
    fetchWorkspace();
    fetchRoundData();
  };

  const handleAddNote = async (appId: string) => {
    if (!noteContent.trim()) return;
    setSavingNote(true);
    try {
      await apiClient.post(`/hr/applications/${appId}/notes`, { content: noteContent.trim() });
      setNoteContent("");
      fetchWorkspace();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to save note");
    } finally { setSavingNote(false); }
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    try {
      await apiClient.patch(`/hr/recruitments/${id}`, { title: wsTitle, status: wsStatus });
      fetchWorkspace();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to save settings");
    } finally { setSavingSettings(false); }
  };

  // ── Round 1 Handlers ────────────────────────────────────────────

  const handleGenerateR1Questions = async () => {
    setR1Generating(true);
    try {
      const res = await apiClient.post(`/hr/recruitments/${id}/generate-questions`, {
        round: "round1",
        count: r1QuestionCount,
        aptitudePercent: 20
      });
      if (res.data?.success) {
        setR1Questions(res.data.data.questions || []);
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to generate questions");
    } finally { setR1Generating(false); }
  };

  const handleSaveR1Assessment = async (approve = false) => {
    if (r1Questions.length === 0) { alert("Please generate or add questions first"); return; }
    setR1Saving(true);
    try {
      const res = await apiClient.post(`/hr/recruitments/${id}/assessments`, {
        round: "round1",
        config: {
          ...r1Config,
          title: `Round 1 MCQ – ${recruitment?.title}`,
          questionsApproved: approve || r1Assessment?.questionsApproved || false
        },
        questions: r1Questions,
      });
      if (res.data?.success) {
        setR1Assessment(res.data.data);
      }
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to save assessment");
    } finally { setR1Saving(false); }
  };

  const handleApproveR1Questions = async () => {
    setR1Saving(true);
    try {
      if (!r1Assessment?.id) {
        const res = await apiClient.post(`/hr/recruitments/${id}/assessments`, {
          round: "round1",
          config: {
            title: `Round 1 MCQ – ${recruitment?.title}`,
            questionsApproved: true
          },
          questions: r1Questions,
        });
        if (res.data?.success) {
          setR1Assessment(res.data.data);
        }
      } else {
        await apiClient.patch(`/hr/assessments/${r1Assessment.id}/questions`, { questions: r1Questions, approved: true });
        setR1Assessment((p: any) => ({ ...p, questionsApproved: true }));
      }
    } catch (err: any) {
      alert("Failed to approve questions");
    } finally { setR1Saving(false); }
  };

  const handleStartR1 = async () => {
    if (!r1Assessment?.id) { alert("Please save and approve questions first"); return; }
    if (!r1Assessment.questionsApproved) { alert("Please approve questions before starting the assessment"); return; }
    setR1Starting(true);
    try {
      const targets = r1TargetAll ? [] : r1SelectedCandidates;
      await apiClient.post(`/hr/assessments/${r1Assessment.id}/start`, { targetCandidates: targets });
      setR1Assessment((p: any) => ({ ...p, status: "active" }));
      fetchRoundData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to start assessment");
    } finally { setR1Starting(false); }
  };

  const handleR1Control = async (action: "pause" | "resume" | "end") => {
    if (!r1Assessment?.id) return;
    try {
      await apiClient.post(`/hr/assessments/${r1Assessment.id}/${action}`);
      setR1Assessment((p: any) => ({ ...p, status: action === "pause" ? "paused" : action === "resume" ? "active" : "ended" }));
    } catch (err: any) {
      alert(`Failed to ${action} assessment`);
    }
  };

  const handlePublishR1Results = async (visible: boolean) => {
    if (!r1Assessment?.id) return;
    try {
      await apiClient.patch(`/hr/assessments/${r1Assessment.id}/publish-results`, { visible });
      setR1Assessment((p: any) => ({ ...p, visibleResults: visible }));
    } catch (err: any) {
      alert("Failed to update result visibility");
    }
  };

  const handlePublishR2Results = async (visible: boolean) => {
    if (!r2Assessment?.id) return;
    try {
      await apiClient.patch(`/hr/assessments/${r2Assessment.id}/publish-results`, { visible });
      setR2Assessment((p: any) => ({ ...p, visibleResults: visible }));
    } catch (err: any) {
      alert("Failed to update result visibility");
    }
  };

  const handleRestartR1Assessment = async () => {
    if (!r1Assessment?.id) return;
    try {
      setR1Saving(true);
      const res = await apiClient.post(`/hr/assessments/${r1Assessment.id}/restart`, r1Config);
      if (res.data?.success) {
        setR1Assessment((p: any) => ({ ...p, status: "active", ...r1Config }));
        setShowR1ConfigModal(false);
        alert("Assessment successfully restarted & reactivated!");
        fetchRoundData();
      }
    } catch (err: any) {
      alert("Failed to restart assessment");
    } finally {
      setR1Saving(false);
    }
  };

  const handleRestartR2Assessment = async () => {
    if (!r2Assessment?.id) return;
    try {
      setR2Saving(true);
      const res = await apiClient.post(`/hr/assessments/${r2Assessment.id}/restart`, r2Config);
      if (res.data?.success) {
        setR2Assessment((p: any) => ({ ...p, status: "active", ...r2Config }));
        setShowR2ConfigModal(false);
        alert("Assessment successfully restarted & reactivated!");
        fetchRoundData();
      }
    } catch (err: any) {
      alert("Failed to restart assessment");
    } finally {
      setR2Saving(false);
    }
  };

  // ── Round 2 Handlers ────────────────────────────────────────────

  const handleGenerateR2Questions = async () => {
    setR2Generating(true);
    try {
      const res = await apiClient.post(`/hr/recruitments/${id}/generate-questions`, {
        round: "round2",
        count: r2QuestionCount
      });
      if (res.data?.success) setR2Questions(res.data.data.questions || []);
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to generate coding questions");
    } finally { setR2Generating(false); }
  };

  const handleSaveR2Assessment = async (approve = false) => {
    if (r2Questions.length === 0) { alert("Please generate coding questions first"); return; }
    setR2Saving(true);
    try {
      const res = await apiClient.post(`/hr/recruitments/${id}/assessments`, {
        round: "round2",
        config: {
          ...r2Config,
          title: `Round 2 Coding – ${recruitment?.title}`,
          questionsApproved: approve || r2Assessment?.questionsApproved || false
        },
        questions: r2Questions,
      });
      if (res.data?.success) {
        setR2Assessment(res.data.data);
      }
    } catch (err: any) {
      alert("Failed to save coding assessment");
    } finally { setR2Saving(false); }
  };

  const handleApproveR2Questions = async () => {
    setR2Saving(true);
    try {
      if (!r2Assessment?.id) {
        const res = await apiClient.post(`/hr/recruitments/${id}/assessments`, {
          round: "round2",
          config: {
            title: `Round 2 Coding – ${recruitment?.title}`,
            questionsApproved: true
          },
          questions: r2Questions,
        });
        if (res.data?.success) {
          setR2Assessment(res.data.data);
        }
      } else {
        await apiClient.patch(`/hr/assessments/${r2Assessment.id}/questions`, { questions: r2Questions, approved: true });
        setR2Assessment((p: any) => ({ ...p, questionsApproved: true }));
      }
    } catch (err: any) {
      alert("Failed to approve coding questions");
    } finally { setR2Saving(false); }
  };

  const handleStartR2 = async () => {
    if (!r2Assessment?.id) { alert("Please save coding questions first"); return; }
    setR2Starting(true);
    try {
      const targets = r2TargetAll ? [] : r2SelectedCandidates;
      await apiClient.post(`/hr/assessments/${r2Assessment.id}/start`, { targetCandidates: targets });
      setR2Assessment((p: any) => ({ ...p, status: "active" }));
      fetchRoundData();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to start coding assessment");
    } finally { setR2Starting(false); }
  };

  // ── Round 3 Handlers ────────────────────────────────────────────

  const handleScheduleInterviews = async () => {
    if (!scheduleForm.scheduledAt) { alert("Please set interview date and time"); return; }
    if (selectedInterviewCandidates.length === 0) { alert("Select at least one candidate"); return; }
    setSchedulingInterview(true);
    try {
      for (const appId of selectedInterviewCandidates) {
        await apiClient.post("/hr/interviews", {
          recruitmentId: id,
          applicationId: appId,
          ...scheduleForm,
        });
      }
      setSelectedInterviewCandidates([]);
      fetchRoundData();
      fetchWorkspace();
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to schedule interview");
    } finally { setSchedulingInterview(false); }
  };

  const handleSubmitEvaluation = async (interviewId: string) => {
    try {
      await apiClient.patch(`/hr/interviews/${interviewId}/evaluate`, evaluation);
      setEvaluatingInterview(null);
      setEvaluation({ communication: 3, technical: 3, problemSolving: 3, confidence: 3, leadership: 3, overall: 3, recommendation: "", notes: "" });
      fetchRoundData();
    } catch (err: any) {
      showCustomAlert("Failed to submit evaluation");
    }
  };

  const handleFinalDecision = (interviewId: string, decision: string) => {
    setConfirmDialog({
      message: `Mark this candidate as ${decision}? This will update their application status.`,
      onConfirm: async () => {
        try {
          await apiClient.patch(`/hr/interviews/${interviewId}/decision`, { decision });
          fetchRoundData(); fetchWorkspace();
        } catch (err: any) {
          showCustomAlert("Failed to update decision");
        }
      }
    });
  };

  // ── Offer Handlers ──────────────────────────────────────────────

  const handleGenerateOffer = async () => {
    if (!selectedOfferCandidate) { showCustomAlert("Select a candidate"); return; }
    setGeneratingOffer(true);
    try {
      const res = await apiClient.post("/hr/offers", { applicationId: selectedOfferCandidate, ...offerConfig });
      if (res.data?.success) { setOffers(p => [...p, res.data.data]); }
    } catch (err: any) {
      showCustomAlert(err.response?.data?.error?.message || "Failed to generate offer");
    } finally { setGeneratingOffer(false); }
  };

  const handleSendOffer = (offerId: string) => {
    setConfirmDialog({
      message: "Send this offer letter to the candidate?",
      onConfirm: async () => {
        try {
          await apiClient.post(`/hr/offers/${offerId}/send`);
          setOffers(p => p.map(o => o.id === offerId ? { ...o, status: "sent" } : o));
        } catch (err: any) {
          showCustomAlert("Failed to send offer");
        }
      }
    });
  };

  // ── Status Badge ────────────────────────────────────────────────
  const getStatusBadge = (status: string) => {
    const map: Record<string, { color: string; bg: string; label: string }> = {
      active: { color: "#16a34a", bg: "rgba(22,163,74,0.1)", label: "Active" },
      paused: { color: "#d97706", bg: "rgba(217,119,6,0.1)", label: "Paused" },
      ended:  { color: "#64748b", bg: "rgba(100,116,139,0.1)", label: "Ended" },
      draft:  { color: "#6366f1", bg: "rgba(99,102,241,0.1)", label: "Configure" },
    };
    const s = map[status] || { color: "var(--hr-slate)", bg: "var(--hr-bg)", label: status };
    return <span style={{ fontSize: 11, fontWeight: 700, color: s.color, background: s.bg, padding: "3px 8px", borderRadius: 6, textTransform: "uppercase" }}>{s.label}</span>;
  };

  if (loading) return <div style={{ textAlign: "center", padding: 60, color: "var(--hr-slate)" }}>Loading Workspace...</div>;
  if (!recruitment) return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <h3>Workspace not found</h3>
      <Link to="/hr/recruitments" style={{ color: "var(--hr-blue)" }}>Back to Recruitments</Link>
    </div>
  );

  const handleViewApplicant = (applicant: any) => { setSelectedApplicant(applicant); setDrawer(true); };

  // Candidates eligible for each round
  const screeningApplicants = applicants.filter(a => ["applied", "review"].includes(a.status));
  const r1Candidates = applicants.filter(a => a.status === "round1");
  const r2Candidates = applicants.filter(a => a.status === "round2");
  const r3Candidates = applicants.filter(a => ["round3", "interview"].includes(a.status));
  const offeredCandidates = applicants.filter(a => ["offered", "hired", "selected"].includes(a.status));

  return (
    <div className="hr-page">
      {/* Breadcrumb */}
      <div className="hr-row" style={{ marginBottom: 20 }}>
        <Link to="/hr/recruitments" className="hr-btn hr-btn-ghost hr-btn-sm" style={{ padding: "5px 8px" }}>
          <ArrowLeft size={14} /> Recruitments
        </Link>
        <span style={{ fontSize: 13, color: "var(--hr-slate)" }}>/ {recruitment.title}</span>
        <div className="hr-spacer" />
        <span className={`hr-badge ${recruitment.status}`}>{recruitment.status}</span>
        {recruitment.recruitmentCode && (
          <span className="hr-badge" style={{ fontFamily: "monospace", letterSpacing: "0.08em" }}>{recruitment.recruitmentCode}</span>
        )}
      </div>

      {/* Header */}
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">{recruitment.title}</h1>
          <p className="hr-page-sub">{recruitment.department} · {recruitment.location}</p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="hr-workspace-tabs">
        {WS_TABS.map(t => {
          const Icon = t.icon;
          const counts: Record<string, number> = {
            applications: stats.total, screening: stats.screening,
            round1: stats.mcq, round2: stats.coding,
            round3: stats.interview, offers: stats.offered
          };
          return (
            <button key={t.key} className={`hr-workspace-tab ${activeTab === t.key ? "active" : ""}`} onClick={() => setActiveTab(t.key)} id={`ws-tab-${t.key}-btn`}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Icon size={13} />{t.label}
                {counts[t.key] !== undefined && counts[t.key] > 0 && (
                  <span style={{ fontSize: 10, fontWeight: 700, background: "rgba(37,99,235,0.12)", color: "var(--hr-blue)", padding: "1px 6px", borderRadius: 99, marginLeft: 2 }}>{counts[t.key]}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="hr-workspace-content">

        {/* ─── OVERVIEW ─── */}
        {activeTab === "overview" && (
          <div className="hr-col">
            <div className="hr-card">
              <div className="hr-card-title">Recruitment Information</div>
              <div className="hr-grid-2" style={{ gap: 14, marginTop: 12 }}>
                {[
                  { k: "Title", v: recruitment.title }, { k: "Department", v: recruitment.department },
                  { k: "Location", v: recruitment.location }, { k: "Employment Type", v: recruitment.empType },
                  { k: "Experience", v: recruitment.expLevel }, { k: "Package", v: recruitment.salary },
                  { k: "Vacancies", v: recruitment.vacancies }, { k: "Deadline", v: recruitment.deadline },
                ].map(r => (
                  <div key={r.k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--hr-border)" }}>
                    <span style={{ fontSize: 13, color: "var(--hr-slate)" }}>{r.k}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: "var(--hr-ink)" }}>{r.v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="hr-grid-2" style={{ alignItems: "start" }}>
              <div className="hr-card">
                <div className="hr-card-title">Application Statistics</div>
                <div className="hr-grid-2" style={{ gap: 10, marginTop: 12 }}>
                  {[
                    { label: "Total Applied", val: stats.total }, { label: "In Screening", val: stats.screening },
                    { label: "MCQ Round", val: stats.mcq }, { label: "Coding Round", val: stats.coding },
                    { label: "Interviews", val: stats.interview }, { label: "Offers Sent", val: stats.offered },
                  ].map(l => (
                    <div key={l.label} style={{ padding: "12px 14px", background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)", borderRadius: 10 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "var(--hr-slate)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{l.label}</div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: "var(--hr-ink)", marginTop: 4 }}>{l.val}</div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="hr-card">
                <div className="hr-card-title">Hiring Funnel</div>
                <div style={{ marginTop: 12 }}>
                  {[
                    { stage: "Applications", val: stats.total }, { stage: "Screened", val: stats.screening },
                    { stage: "MCQ Round", val: stats.mcq }, { stage: "Coding Round", val: stats.coding },
                    { stage: "Interviews", val: stats.interview }, { stage: "Offers", val: stats.offered },
                  ].map(s => {
                    const pct = stats.total > 0 ? (s.val / stats.total) * 100 : 0;
                    return (
                      <div key={s.stage} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--hr-muted)", marginBottom: 4 }}>
                          <span>{s.stage}</span><span>{s.val} ({pct.toFixed(0)}%)</span>
                        </div>
                        <div style={{ height: 6, background: "rgba(15,23,42,0.06)", borderRadius: 999 }}>
                          <div style={{ width: `${pct}%`, height: "100%", background: "var(--hr-blue)", borderRadius: 999 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── APPLICATIONS ─── */}
        {activeTab === "applications" && (
          <div>
            <div className="hr-table-wrap" style={{ marginTop: 12 }}>
              <table className="hr-table">
                <thead><tr><th>Candidate</th><th>Email</th><th>Status</th><th>Applied</th><th>Scores</th><th style={{ textAlign: "right" }}>Actions</th></tr></thead>
                <tbody>
                  {applicants.length === 0 ? (
                    <tr><td colSpan={6}><div className="hr-empty"><div className="hr-empty-icon"><Users size={22} /></div><p className="hr-empty-title">No applications received yet</p></div></td></tr>
                  ) : (
                    applicants.map(app => (
                      <tr key={app.id}>
                        <td><div style={{ fontWeight: 600, color: "var(--hr-ink)" }}>{app.studentName}</div></td>
                        <td>{app.studentEmail}</td>
                        <td><span className={`hr-tag ${app.status === "rejected" ? "grey" : "blue"}`}>{app.stageLabel || app.status}</span></td>
                        <td>{app.submittedDate}</td>
                        <td>
                          {app.mcqScore != null && <span style={{ fontSize: 11, marginRight: 6 }}>MCQ: <strong>{app.mcqScore}%</strong></span>}
                          {app.codingScore != null && <span style={{ fontSize: 11 }}>Code: <strong>{app.codingScore}%</strong></span>}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => handleViewApplicant(app)}>
                            <Eye size={12} style={{ marginRight: 4 }} /> View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── SCREENING ─── */}
        {activeTab === "screening" && (
          <div className="hr-grid-2" style={{ alignItems: "start", gap: 20 }}>
            <div className="hr-card" style={{ padding: 0, overflow: "hidden" }}>
              <div style={{ padding: "16px 18px", borderBottom: "1px solid var(--hr-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="hr-section-title">Candidates in Screening ({screeningApplicants.length})</span>
                <button
                  className="hr-btn hr-btn-primary hr-btn-sm"
                  disabled={screeningApplicants.length === 0}
                  onClick={() => {
                    setConfirmDialog({
                      message: `Advance all ${screeningApplicants.length} candidates to Round 1 MCQ?`,
                      onConfirm: async () => {
                        try {
                          await apiClient.post(`/hr/recruitments/${id}/bulk-advance`, {
                            applicationIds: screeningApplicants.map(a => a.id),
                            status: "round1",
                            stageLabel: "MCQ Assessment"
                          });
                          fetchWorkspace();
                        } catch { showCustomAlert("Failed to advance candidates"); }
                      }
                    });
                  }}
                >
                  <Zap size={12} /> Advance All to Round 1
                </button>
              </div>
              <div style={{ padding: 12 }}>
                {screeningApplicants.length === 0 ? (
                  <p style={{ textAlign: "center", fontSize: 13, color: "var(--hr-slate)", padding: 20 }}>No candidates in screening stage</p>
                ) : (
                  screeningApplicants.map(a => (
                    <div key={a.id} className="hr-notif-item" style={{ padding: 12, cursor: "pointer", borderBottom: "1px solid var(--hr-border)" }} onClick={() => handleViewApplicant(a)}>
                      <div style={{ fontWeight: 600 }}>{a.studentName}</div>
                      <div style={{ fontSize: 11, color: "var(--hr-slate)" }}>{a.studentEmail}</div>
                      {a.aiScreening && (
                        <div style={{ fontSize: 11, marginTop: 4, color: a.aiScreening.matchScore >= 70 ? "#16a34a" : "#d97706" }}>
                          AI Match: {a.aiScreening.matchScore}% — {a.aiScreening.recommendation}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="hr-card">
              <div className="hr-card-title">Resume Screening Panel</div>
              {selectedApplicant && ["applied", "review"].includes(selectedApplicant.status) ? (
                <div className="hr-col" style={{ gap: 14 }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{selectedApplicant.studentName}</div>
                  <div style={{ fontSize: 12, color: "var(--hr-slate)" }}>{selectedApplicant.studentEmail}</div>
                  {selectedApplicant.aiScreening ? (
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>AI Screening Result</div>
                      <div style={{ fontSize: 13, color: "#16a34a", fontWeight: 700 }}>Match Score: {selectedApplicant.aiScreening.matchScore}%</div>
                      <p style={{ fontSize: 12, color: "var(--hr-muted)", marginTop: 6 }}>{selectedApplicant.aiScreening.summary}</p>
                    </div>
                  ) : (
                    <button
                      className="hr-btn hr-btn-secondary hr-btn-sm"
                      onClick={async () => {
                        try {
                          await apiClient.post(`/hr/applications/${selectedApplicant.id}/screen`, { resumeText: selectedApplicant.resumeText || "" });
                          fetchWorkspace();
                        } catch { alert("AI screening failed"); }
                      }}
                    >
                      <Bot size={12} /> Run AI Screening
                    </button>
                  )}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="hr-btn hr-btn-primary hr-btn-sm" disabled={updatingStage} onClick={() => handleUpdateStage(selectedApplicant.id, "round1", "MCQ Assessment")}>
                      <ArrowRight size={12} /> Advance to Round 1
                    </button>
                    <button className="hr-btn hr-btn-danger hr-btn-sm" disabled={updatingStage} onClick={() => handleUpdateStage(selectedApplicant.id, "rejected", "Rejected")}>
                      <XCircle size={12} /> Reject
                    </button>
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "var(--hr-slate)", lineHeight: 1.6 }}>Select a candidate from the left list to review their profile and run AI screening.</p>
              )}
            </div>
          </div>
        )}

        {/* ─── ROUND 1 ─── */}
        {activeTab === "round1" && (
          <div className="hr-col">
            {!r1Assessment ? (
              <div className="hr-card" style={{ padding: 40, textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(37,99,235,0.08)", color: "var(--hr-blue)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto" }}>
                  <FileText size={24} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-slate)" }}>No MCQ Assessment Created</h3>
                <p style={{ fontSize: 13, color: "var(--hr-slate)", margin: "8px 0 20px 0" }}>Create and configure a Round 1 MCQ assessment to evaluate candidates.</p>
                <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ margin: "0 auto" }} onClick={() => setShowR1ConfigModal(true)}>
                  <Settings size={14} style={{ marginRight: 6 }} /> Create Assessment
                </button>
              </div>
            ) : (
              <div className="hr-col" style={{ gap: 16 }}>

                {/* ── Summary Card ── */}
                <div className="hr-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div className="hr-card-title">{r1Assessment.title || "Round 1 – MCQ Assessment"}</div>
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 12.5, color: "var(--hr-slate)", marginTop: 8 }}>
                        <span><strong>Duration:</strong> {r1Assessment.durationMinutes || 20} mins</span>
                        <span><strong>Pass Mark:</strong> {r1Assessment.passMarks || 60}%</span>
                        <span><strong>Max Violations:</strong> {r1Assessment.maxViolations || 3}</span>
                        <span style={{ color: r1Assessment.questionsApproved ? "#16a34a" : "#d97706", fontWeight: 700 }}>
                          {r1Assessment.questionsApproved ? "✓ Questions Approved" : "⚠ Questions Pending"}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                      {getStatusBadge(r1Assessment.status || "draft")}
                      {r1Assessment.status !== "active" && r1Assessment.status !== "paused" && (
                        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR1ConfigModal(true)}>
                          <Edit3 size={12} /> Configure
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Action Row */}
                  <div style={{ display: "flex", gap: 10, marginTop: 16, borderTop: "1px solid var(--hr-border)", paddingTop: 14, flexWrap: "wrap", alignItems: "center" }}>
                    {r1Assessment.status === "draft" && r1Assessment.questionsApproved && (
                      <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={handleStartR1} disabled={r1Starting}>
                        <Play size={12} /> {r1Starting ? "Starting..." : "Start Assessment"}
                      </button>
                    )}
                    {r1Assessment.status === "draft" && !r1Assessment.questionsApproved && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR1ConfigModal(true)}>
                        <Sparkles size={12} /> Generate &amp; Approve Questions
                      </button>
                    )}
                    {r1Assessment.status === "active" && (
                      <>
                        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => handleR1Control("pause")}><Pause size={12} /> Pause</button>
                        <button className="hr-btn hr-btn-danger hr-btn-sm" onClick={() => handleR1Control("end")}><StopCircle size={12} /> End Assessment</button>
                      </>
                    )}
                    {r1Assessment.status === "paused" && (
                      <>
                        <button className="hr-btn hr-btn-success hr-btn-sm" onClick={() => handleR1Control("resume")}><Play size={12} /> Resume</button>
                        <button className="hr-btn hr-btn-danger hr-btn-sm" onClick={() => handleR1Control("end")}><StopCircle size={12} /> End Assessment</button>
                      </>
                    )}
                    {r1Assessment.status === "ended" && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR1ConfigModal(true)}>
                        <RotateCcw size={12} /> Restart Assessment
                      </button>
                    )}
                    {r1Questions.length > 0 && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR1QuestionsList(!showR1QuestionsList)}>
                        {showR1QuestionsList ? "Hide Questions" : `View Questions (${r1Questions.length})`}
                      </button>
                    )}
                    {/* Publish / Hide results from students */}
                    {r1Results.length > 0 && (
                      <button
                        className={`hr-btn ${r1Assessment?.visibleResults ? "hr-btn-danger" : "hr-btn-success"} hr-btn-sm`}
                        onClick={() => handlePublishR1Results(!r1Assessment?.visibleResults)}
                      >
                        <Eye size={12} /> {r1Assessment?.visibleResults ? "Hide Results from Students" : "Publish Results to Students"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Target candidates (only in draft after approval) */}
                {r1Assessment.status === "draft" && r1Assessment.questionsApproved && (
                  <div className="hr-card">
                    <div className="hr-card-title" style={{ marginBottom: 12 }}>Target Candidates for Assessment</div>
                    <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                      <label style={{ display: "flex", gap: 6, alignItems: "center", cursor: "pointer", fontSize: 13 }}>
                        <input type="radio" checked={r1TargetAll} onChange={() => setR1TargetAll(true)} />
                        <span>All eligible candidates <strong>({r1Candidates.length})</strong></span>
                      </label>
                      <label style={{ display: "flex", gap: 6, alignItems: "center", cursor: "pointer", fontSize: 13 }}>
                        <input type="radio" checked={!r1TargetAll} onChange={() => setR1TargetAll(false)} />
                        Select specific candidates
                      </label>
                    </div>
                    {!r1TargetAll && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {r1Candidates.map(c => (
                          <label key={c.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 10px", borderRadius: 8, border: "1px solid var(--hr-border)", cursor: "pointer", fontSize: 13 }}>
                            <input type="checkbox" checked={r1SelectedCandidates.includes(c.id)} onChange={e => setR1SelectedCandidates(p => e.target.checked ? [...p, c.id] : p.filter(x => x !== c.id))} />
                            <span style={{ flex: 1 }}>{c.studentName}</span>
                            <span style={{ fontSize: 11, color: "var(--hr-slate)" }}>{c.studentEmail}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Questions preview (collapsed by default, toggled via button) */}
                {showR1QuestionsList && r1Questions.length > 0 && (
                  <div className="hr-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div className="hr-card-title">
                        {r1Questions.length} MCQ Questions
                        {r1Assessment.questionsApproved && <span style={{ fontSize: 11, color: "#16a34a", marginLeft: 8 }}>✓ Approved</span>}
                      </div>
                      <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR1QuestionsList(false)}><X size={14} /></button>
                    </div>
                    <div className="hr-col" style={{ gap: 8 }}>
                      {r1Questions.map((q, i) => (
                        <MCQQuestionCard
                          key={q.id || i} question={q} index={i}
                          onEdit={(idx, updated) => setR1Questions(p => { const n = [...p]; n[idx] = updated; return n; })}
                          onRemove={(idx) => setR1Questions(p => p.filter((_, ii) => ii !== idx))}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Results Section — always visible when results exist */}
                {r1Results.length > 0 && (
                  <div className="hr-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div className="hr-card-title">Round 1 Results — {r1Results.length} Submissions</div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {r1Assessment.status === "ended" && !showR1Results && (
                          <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR1Results(false)}><X size={14} /></button>
                        )}
                      </div>
                    </div>
                    <div className="hr-table-wrap">
                      <table className="hr-table">
                        <thead><tr><th>Candidate</th><th>Score</th><th>%</th><th>Status</th><th>Violations</th><th>Submitted At</th><th>Actions</th></tr></thead>
                        <tbody>
                          {r1Results.map(sub => {
                            const app = applicants.find(a => a.id === sub.applicationId);
                            const passed = (sub.percentage ?? 0) >= (r1Assessment?.passMarks ?? r1Config.passMarks);
                            return (
                              <tr key={sub.id}>
                                <td>{app?.studentName || sub.studentId}</td>
                                <td>{sub.score != null ? `${sub.score}/${sub.maxScore}` : "—"}</td>
                                <td>
                                  <span style={{ fontWeight: 700, color: passed ? "#16a34a" : "#dc2626" }}>
                                    {sub.percentage != null ? `${sub.percentage}%` : "—"}
                                  </span>
                                </td>
                                <td>{sub.status === "submitted" ? <span style={{ color: "#16a34a", fontSize: 12, fontWeight: 700 }}>✓ Submitted</span> : <span style={{ color: "#d97706", fontSize: 12 }}>{sub.status}</span>}</td>
                                <td>{sub.violationCount > 0 ? <span style={{ color: "#dc2626", fontWeight: 700 }}>{sub.violationCount}</span> : "0"}</td>
                                <td style={{ fontSize: 11 }}>{sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "—"}</td>
                                <td>
                                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                    {app?.mcqShared ? (
                                      <span style={{ fontSize: 11, color: "#16a34a", fontWeight: 700 }}>✓ Shared</span>
                                    ) : app ? (
                                      <button className="hr-btn hr-btn-secondary hr-btn-sm" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => handleShareResult(app.id, "round1")}>
                                        Share
                                      </button>
                                    ) : null}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* ── Advance to Round 2 (shows whenever results exist) ── */}
                {r1Results.length > 0 && (() => {
                  const passedResults = r1Results.filter(sub => (sub.percentage ?? 0) >= (r1Assessment?.passMarks ?? r1Config.passMarks));
                  const passedApps = passedResults
                    .map(sub => applicants.find(a => a.id === sub.applicationId))
                    .filter((a): a is any => !!a && a.stageLabel !== "Coding Challenge");
                  if (passedApps.length === 0) return (
                    <div className="hr-card" style={{ border: "1px solid rgba(22,163,74,0.2)", background: "rgba(22,163,74,0.03)" }}>
                      <div className="hr-card-title" style={{ color: "#16a34a", marginBottom: 6 }}>Advance to Round 2</div>
                      <p style={{ fontSize: 13, color: "var(--hr-slate)" }}>No candidates have passed the pass mark ({r1Assessment?.passMarks ?? r1Config.passMarks}%) yet.</p>
                    </div>
                  );
                  return (
                    <div className="hr-card" style={{ border: "1px solid rgba(37,99,235,0.25)", background: "rgba(37,99,235,0.03)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div>
                          <div className="hr-card-title" style={{ color: "var(--hr-blue)" }}>Advance to Round 2 – Coding Challenge</div>
                          <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 4 }}>
                            <strong>{passedApps.length}</strong> candidate{passedApps.length !== 1 ? "s" : ""} scored ≥ {r1Assessment?.passMarks ?? r1Config.passMarks}% pass mark
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            className="hr-btn hr-btn-secondary hr-btn-sm"
                            onClick={() => setR1AdvanceSelected(p =>
                              p.length === passedApps.length ? [] : passedApps.map((a: any) => a.id)
                            )}
                          >
                            {r1AdvanceSelected.length === passedApps.length && passedApps.length > 0 ? "Deselect All" : "Select All Passed"}
                          </button>
                        </div>
                      </div>

                      {/* Candidate checklist */}
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                        {passedApps.map((app: any) => {
                          const sub = r1Results.find(s => s.applicationId === app.id);
                          const isSelected = r1AdvanceSelected.includes(app.id);
                          return (
                            <label
                              key={app.id}
                              style={{
                                display: "flex", alignItems: "center", gap: 10,
                                padding: "10px 14px", borderRadius: 8,
                                border: `1.5px solid ${isSelected ? "var(--hr-blue)" : "var(--hr-border)"}`,
                                background: isSelected ? "rgba(37,99,235,0.07)" : "transparent",
                                cursor: "pointer", transition: "all 0.15s"
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={e => setR1AdvanceSelected(p =>
                                  e.target.checked ? [...p, app.id] : p.filter(x => x !== app.id)
                                )}
                              />
                              <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{app.studentName}</span>
                              <span style={{ fontSize: 11, color: "var(--hr-slate)" }}>{app.studentEmail}</span>
                              <span style={{
                                fontSize: 12, fontWeight: 700, color: "#16a34a",
                                background: "rgba(22,163,74,0.1)", padding: "2px 8px", borderRadius: 20
                              }}>
                                {sub?.percentage ?? 0}%
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      {/* Action footer */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--hr-border)", paddingTop: 12 }}>
                        <span style={{ fontSize: 12, color: "var(--hr-slate)" }}>
                          {r1AdvanceSelected.length === 0
                            ? "Select candidates above to advance"
                            : `${r1AdvanceSelected.length} of ${passedApps.length} candidate${r1AdvanceSelected.length !== 1 ? "s" : ""} selected`
                          }
                        </span>
                        <button
                          className="hr-btn hr-btn-primary hr-btn-sm"
                          disabled={r1AdvanceSelected.length === 0 || advancingR1}
                          onClick={() => {
                            setConfirmDialog({
                              message: `Advance ${r1AdvanceSelected.length} candidate(s) to Round 2 – Coding Challenge?`,
                              onConfirm: async () => {
                                setAdvancingR1(true);
                                try {
                                  await bulkUpdateStage(r1AdvanceSelected, "round2", "Coding Challenge");
                                  setR1AdvanceSelected([]);
                                } finally { setAdvancingR1(false); }
                              }
                            });
                          }}
                        >
                          {advancingR1
                            ? <><RefreshCw size={12} className="spin" /> Advancing...</>
                            : <><ArrowRight size={12} /> Advance {r1AdvanceSelected.length > 0 ? `${r1AdvanceSelected.length} Selected` : "Selected"} to Round 2</>
                          }
                        </button>
                      </div>
                    </div>
                  );
                })()}

              </div>
            )}
          </div>
        )}

        {/* ─── ROUND 2 ─── */}
        {activeTab === "round2" && (
          <div className="hr-col">
            {!r2Assessment ? (
              <div className="hr-card" style={{ padding: 40, textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(124,58,237,0.08)", color: "var(--hr-purple)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto" }}>
                  <Code size={24} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-slate)" }}>No Coding Assessment Created</h3>
                <p style={{ fontSize: 13, color: "var(--hr-slate)", margin: "8px 0 20px 0" }}>Create a Round 2 coding challenge to evaluate candidates' programming skills.</p>
                <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ margin: "0 auto" }} onClick={() => setShowR2ConfigModal(true)}>
                  <Settings size={14} style={{ marginRight: 6 }} /> Create Assessment
                </button>
              </div>
            ) : (
              <div className="hr-col" style={{ gap: 16 }}>
                {/* Summary Card */}
                <div className="hr-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                    <div style={{ flex: 1 }}>
                      <div className="hr-card-title">{r2Assessment.title || "Round 2 – Coding Assessment"}</div>
                      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: 12.5, color: "var(--hr-slate)", marginTop: 8 }}>
                        <span><strong>Duration:</strong> {r2Assessment.durationMinutes || 90} mins</span>
                        <span><strong>Pass Mark:</strong> {r2Assessment.passMarks || 60}%</span>
                        <span style={{ color: r2Assessment.questionsApproved ? "#16a34a" : "#d97706", fontWeight: 700 }}>
                          {r2Assessment.questionsApproved ? "✓ Problems Approved" : "⚠ Problems Pending"}
                        </span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", flexShrink: 0 }}>
                      {getStatusBadge(r2Assessment.status || "draft")}
                      {r2Assessment.status !== "active" && r2Assessment.status !== "paused" && (
                        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR2ConfigModal(true)}>
                          <Edit3 size={12} /> Configure
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Action Row */}
                  <div style={{ display: "flex", gap: 10, marginTop: 16, borderTop: "1px solid var(--hr-border)", paddingTop: 14, flexWrap: "wrap", alignItems: "center" }}>
                    {r2Assessment.questionsApproved && (!r2Assessment.status || r2Assessment.status === "draft") && (
                      <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={handleStartR2} disabled={r2Starting}>
                        <Play size={12} /> {r2Starting ? "Starting..." : `Start Assessment (${r2TargetAll ? r2Candidates.length : r2SelectedCandidates.length} candidates)`}
                      </button>
                    )}
                    {(!r2Assessment.status || r2Assessment.status === "draft") && !r2Assessment.questionsApproved && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR2ConfigModal(true)}>
                        <Sparkles size={12} /> Generate &amp; Approve Problems
                      </button>
                    )}
                    {r2Assessment.status === "active" && (
                      <>
                        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={async () => { await apiClient.post(`/hr/assessments/${r2Assessment.id}/pause`); setR2Assessment((p: any) => ({ ...p, status: "paused" })); fetchRoundData(); }}><Pause size={12} /> Pause</button>
                        <button className="hr-btn hr-btn-danger hr-btn-sm" onClick={async () => { await apiClient.post(`/hr/assessments/${r2Assessment.id}/end`); setR2Assessment((p: any) => ({ ...p, status: "ended" })); fetchRoundData(); }}><StopCircle size={12} /> End Assessment</button>
                      </>
                    )}
                    {r2Assessment.status === "paused" && (
                      <>
                        <button className="hr-btn hr-btn-success hr-btn-sm" onClick={async () => { await apiClient.post(`/hr/assessments/${r2Assessment.id}/resume`); setR2Assessment((p: any) => ({ ...p, status: "active" })); fetchRoundData(); }}><Play size={12} /> Resume</button>
                        <button className="hr-btn hr-btn-danger hr-btn-sm" onClick={async () => { await apiClient.post(`/hr/assessments/${r2Assessment.id}/end`); setR2Assessment((p: any) => ({ ...p, status: "ended" })); fetchRoundData(); }}><StopCircle size={12} /> End Assessment</button>
                      </>
                    )}
                    {r2Assessment.status === "ended" && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR2ConfigModal(true)}>
                        <RotateCcw size={12} /> Restart Assessment
                      </button>
                    )}
                    {r2Questions.length > 0 && (
                      <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR2QuestionsList(!showR2QuestionsList)}>
                        {showR2QuestionsList ? "Hide Problems" : `View Problems (${r2Questions.length})`}
                      </button>
                    )}
                    {r2Results.length > 0 && (
                      <button
                        className={`hr-btn ${r2Assessment?.visibleResults ? "hr-btn-danger" : "hr-btn-success"} hr-btn-sm`}
                        onClick={() => handlePublishR2Results(!r2Assessment?.visibleResults)}
                      >
                        <Eye size={12} /> {r2Assessment?.visibleResults ? "Hide Results from Students" : "Publish Results to Students"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Target candidates (only in draft after approval) */}
                {r2Assessment.status === "draft" && r2Assessment.questionsApproved && (
                  <div className="hr-card">
                    <div className="hr-card-title" style={{ marginBottom: 12 }}>Target Candidates for Assessment</div>
                    <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                      <label style={{ display: "flex", gap: 6, alignItems: "center", cursor: "pointer", fontSize: 13 }}>
                        <input type="radio" checked={r2TargetAll} onChange={() => setR2TargetAll(true)} />
                        <span>All eligible candidates <strong>({r2Candidates.length})</strong></span>
                      </label>
                      <label style={{ display: "flex", gap: 6, alignItems: "center", cursor: "pointer", fontSize: 13 }}>
                        <input type="radio" checked={!r2TargetAll} onChange={() => setR2TargetAll(false)} />
                        Select specific candidates
                      </label>
                    </div>
                    {!r2TargetAll && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        {r2Candidates.map(c => (
                          <label key={c.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 10px", borderRadius: 8, border: "1px solid var(--hr-border)", cursor: "pointer", fontSize: 13 }}>
                            <input type="checkbox" checked={r2SelectedCandidates.includes(c.id)} onChange={e => setR2SelectedCandidates(p => e.target.checked ? [...p, c.id] : p.filter(x => x !== c.id))} />
                            <span style={{ flex: 1 }}>{c.studentName}</span>
                            <span style={{ fontSize: 11, color: "var(--hr-slate)" }}>{c.studentEmail}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Problems preview (collapsed by default) */}
                {showR2QuestionsList && r2Questions.length > 0 && (
                  <div className="hr-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div className="hr-card-title">
                        {r2Questions.length} Coding Problems
                        {r2Assessment.questionsApproved && <span style={{ fontSize: 11, color: "#16a34a", marginLeft: 8 }}>✓ Approved</span>}
                      </div>
                      <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR2QuestionsList(false)}><X size={14} /></button>
                    </div>
                    <div className="hr-col" style={{ gap: 8 }}>
                      {r2Questions.map((q, i) => <CodingQuestionCard key={q.id || i} question={q} index={i} onRemove={(idx) => setR2Questions(p => p.filter((_, ii) => ii !== idx))} />)}
                    </div>
                  </div>
                )}

                {/* Results Section — always visible when results exist */}
                {r2Results.length > 0 && (
                  <div className="hr-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div className="hr-card-title">Round 2 Results — {r2Results.length} Submissions</div>
                    </div>
                    <div className="hr-table-wrap">
                      <table className="hr-table">
                        <thead><tr><th>Candidate</th><th>Score</th><th>%</th><th>Language</th><th>Submitted At</th><th>Actions</th></tr></thead>
                        <tbody>
                          {r2Results.map(sub => {
                            const app = applicants.find(a => a.id === sub.applicationId);
                            const passed = (sub.percentage ?? 0) >= (r2Assessment?.passMarks ?? r2Config.passMarks);
                            return (
                              <tr key={sub.id}>
                                <td>{app?.studentName || sub.studentId}</td>
                                <td>{sub.score != null ? `${sub.score}/${sub.maxScore}` : "—"}</td>
                                <td><span style={{ fontWeight: 700, color: passed ? "#16a34a" : "#dc2626" }}>{sub.percentage != null ? `${sub.percentage}%` : "—"}</span></td>
                                <td>{sub.language || "—"}</td>
                                <td style={{ fontSize: 11 }}>{sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "—"}</td>
                                <td>
                                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                                    {app?.codingShared ? (
                                      <span style={{ fontSize: 11, color: "#16a34a", fontWeight: 700 }}>✓ Shared</span>
                                    ) : app ? (
                                      <button className="hr-btn hr-btn-secondary hr-btn-sm" style={{ padding: "4px 8px", fontSize: 11 }} onClick={() => handleShareResult(app.id, "round2")}>Share</button>
                                    ) : null}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Advance to Round 3 */}
                {r2Results.length > 0 && (() => {
                  const passedResults = r2Results.filter(sub => (sub.percentage ?? 0) >= (r2Assessment?.passMarks ?? r2Config.passMarks));
                  const passedApps = passedResults.map(sub => applicants.find(a => a.id === sub.applicationId)).filter((a): a is any => !!a && a.stageLabel !== "Technical Interview");
                  if (passedApps.length === 0) return (
                    <div className="hr-card" style={{ border: "1px solid rgba(22,163,74,0.2)", background: "rgba(22,163,74,0.03)" }}>
                      <div className="hr-card-title" style={{ color: "#16a34a", marginBottom: 6 }}>Advance to Round 3</div>
                      <p style={{ fontSize: 13, color: "var(--hr-slate)" }}>No candidates have passed the pass mark ({r2Assessment?.passMarks ?? r2Config.passMarks}%) yet.</p>
                    </div>
                  );
                  return (
                    <div className="hr-card" style={{ border: "1px solid rgba(124,58,237,0.25)", background: "rgba(124,58,237,0.03)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                        <div>
                          <div className="hr-card-title" style={{ color: "var(--hr-purple)" }}>Advance to Round 3 – Technical Interview</div>
                          <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 4 }}><strong>{passedApps.length}</strong> candidate{passedApps.length !== 1 ? "s" : ""} scored ≥ {r2Assessment?.passMarks ?? r2Config.passMarks}% pass mark</div>
                        </div>
                        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setR2AdvanceSelected(p => p.length === passedApps.length ? [] : passedApps.map((a: any) => a.id))}>
                          {r2AdvanceSelected.length === passedApps.length && passedApps.length > 0 ? "Deselect All" : "Select All Passed"}
                        </button>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                        {passedApps.map((app: any) => {
                          const sub = r2Results.find(s => s.applicationId === app.id);
                          const isSelected = r2AdvanceSelected.includes(app.id);
                          return (
                            <label key={app.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 8, border: `1.5px solid ${isSelected ? "var(--hr-purple)" : "var(--hr-border)"}`, background: isSelected ? "rgba(124,58,237,0.07)" : "transparent", cursor: "pointer", transition: "all 0.15s" }}>
                              <input type="checkbox" checked={isSelected} onChange={e => setR2AdvanceSelected(p => e.target.checked ? [...p, app.id] : p.filter(x => x !== app.id))} />
                              <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{app.studentName}</span>
                              <span style={{ fontSize: 11, color: "var(--hr-slate)" }}>{app.studentEmail}</span>
                              <span style={{ fontSize: 12, fontWeight: 700, color: "#16a34a", background: "rgba(22,163,74,0.1)", padding: "2px 8px", borderRadius: 20 }}>{sub?.percentage ?? 0}%</span>
                            </label>
                          );
                        })}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--hr-border)", paddingTop: 12 }}>
                        <span style={{ fontSize: 12, color: "var(--hr-slate)" }}>{r2AdvanceSelected.length === 0 ? "Select candidates above to advance" : `${r2AdvanceSelected.length} of ${passedApps.length} candidate${r2AdvanceSelected.length !== 1 ? "s" : ""} selected`}</span>
                        <button
                          className="hr-btn hr-btn-primary hr-btn-sm"
                          disabled={r2AdvanceSelected.length === 0 || advancingR2}
                          onClick={() => {
                            setConfirmDialog({
                              message: `Advance ${r2AdvanceSelected.length} candidate(s) to Round 3 – Technical Interview?`,
                              onConfirm: async () => {
                                setAdvancingR2(true);
                                try {
                                  await bulkUpdateStage(r2AdvanceSelected, "round3", "Technical Interview");
                                  setR2AdvanceSelected([]);
                                } finally { setAdvancingR2(false); }
                              }
                            });
                          }}
                        >
                          {advancingR2 ? <><RefreshCw size={12} className="spin" /> Advancing...</> : <><ArrowRight size={12} /> Advance {r2AdvanceSelected.length > 0 ? `${r2AdvanceSelected.length} Selected` : "Selected"} to Round 3</>}
                        </button>
                      </div>
                    </div>
                  );
                })()}

              </div>
            )}
          </div>
        )}

        {/* ─── ROUND 3 ─── */}
        {activeTab === "round3" && (
          <div className="hr-col">
            {interviews.length === 0 ? (
              <div className="hr-card" style={{ padding: 40, textAlign: "center" }}>
                <div style={{ width: 48, height: 48, borderRadius: "50%", background: "rgba(5,150,105,0.08)", color: "var(--hr-green)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px auto" }}>
                  <Calendar size={24} />
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-slate)" }}>No Interviews Scheduled</h3>
                <p style={{ fontSize: 13, color: "var(--hr-slate)", margin: "8px 0 20px 0" }}>Schedule Round 3 interviews to evaluate candidate communication and technical skills.</p>
                <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ margin: "0 auto" }} onClick={() => setShowR3ConfigModal(true)}>
                  Schedule Interview
                </button>
              </div>
            ) : (
              <div className="hr-col" style={{ gap: 16 }}>
                <div className="hr-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div className="hr-card-title">Technical Interviews Panel</div>
                      <p style={{ fontSize: 12.5, color: "var(--hr-slate)", marginTop: 4 }}>Manage active interview pipeline scheduling and candidate technical score sheets.</p>
                    </div>
                    <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => setShowR3ConfigModal(true)}>
                      <Calendar size={12} /> Schedule New Slot
                    </button>
                  </div>
                </div>

                <div className="hr-card">
                  <div className="hr-card-title">Scheduled Interviews ({interviews.length})</div>
                  <div className="hr-col" style={{ gap: 12, marginTop: 12 }}>
                    {interviews.map(iv => (
                      <div key={iv.id} style={{ padding: 14, border: "1px solid var(--hr-border)", borderRadius: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>{iv.studentName}</div>
                            <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 2 }}>
                              <Calendar size={10} style={{ marginRight: 4 }} />
                              {iv.scheduledAt ? new Date(iv.scheduledAt).toLocaleString() : "TBD"} · {iv.durationMinutes}min
                            </div>
                            {iv.meetingLink && (
                              <button
                                onClick={() => navigate(`/hr/meeting-room/${iv.id}`)}
                                className="hr-btn hr-btn-primary hr-btn-sm"
                                style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", fontSize: 11.5, borderRadius: 6 }}
                              >
                                <Play size={11} fill="currentColor" /> Join Meeting
                              </button>
                            )}
                            <div style={{ fontSize: 11, color: "var(--hr-slate)", marginTop: 6 }}>Interviewer: {iv.interviewerName}</div>
                            {iv.notes && (
                              <div style={{ marginTop: 8 }}>
                                <button
                                  className="hr-btn hr-btn-secondary hr-btn-sm"
                                  onClick={() => {
                                    const next = new Set(expandedNotes);
                                    if (next.has(iv.id)) next.delete(iv.id);
                                    else next.add(iv.id);
                                    setExpandedNotes(next);
                                  }}
                                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "4px 8px", fontSize: 10.5, borderRadius: 6 }}
                                >
                                  <FileText size={11} /> {expandedNotes.has(iv.id) ? "Hide Notes" : "View Interview Notes"}
                                </button>
                                {expandedNotes.has(iv.id) && (
                                  <div style={{ marginTop: 8, padding: "8px 12px", background: "#f8fafc", border: "1px solid var(--hr-border)", borderRadius: 8, fontSize: 11.5, maxWidth: "100%", whiteSpace: "pre-wrap", color: "var(--hr-ink)" }}>
                                    <strong style={{ color: "var(--hr-slate)", display: "block", marginBottom: 3 }}>Evaluation Notes:</strong>
                                    {iv.notes}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                          <div style={{ display: "flex", gap: 6, flexDirection: "column", alignItems: "flex-end" }}>
                            {getStatusBadge(iv.status)}
                            {iv.status !== "evaluated" && (
                              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setEvaluatingInterview(iv.id)}>
                                <Star size={12} style={{ marginRight: 4 }} /> Evaluate
                              </button>
                            )}
                            {iv.evaluation && (
                              <>
                                <div style={{ fontSize: 11, color: "#16a34a", fontWeight: 700 }}>Score: {iv.evaluation.overallScore}%</div>
                                <div style={{ marginTop: 4 }}>
                                  {applicants.find(a => a.id === iv.applicationId)?.interviewShared ? (
                                    <span style={{ fontSize: 11, color: "#16a34a", fontWeight: 700 }}>✓ Shared</span>
                                  ) : (
                                    <button className="hr-btn hr-btn-secondary hr-btn-sm" style={{ padding: "3px 6px", fontSize: 10 }} onClick={() => handleShareResult(iv.applicationId, "round3")}>
                                      Share Result
                                    </button>
                                  )}
                                </div>
                              </>
                            )}
                            {iv.status === "evaluated" && !iv.finalDecision && (
                              <div style={{ display: "flex", gap: 4 }}>
                                <button className="hr-btn hr-btn-success hr-btn-sm" onClick={() => handleFinalDecision(iv.id, "selected")}><ThumbsUp size={10} /> Select</button>
                                <button className="hr-btn hr-btn-danger hr-btn-sm" onClick={() => handleFinalDecision(iv.id, "rejected")}><ThumbsDown size={10} /> Reject</button>
                              </div>
                            )}
                            {iv.finalDecision && <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: iv.finalDecision === "selected" ? "#16a34a" : "#dc2626" }}>{iv.finalDecision}</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ─── OFFERS ─── */}
        {activeTab === "offers" && (
          <div className="hr-col">
            <div className="hr-card">
              <div className="hr-card-title">Generate Offer Letter</div>
              <div className="hr-col" style={{ gap: 12, marginTop: 12 }}>
                <div className="hr-form-group">
                  <label className="hr-form-label">Select Candidate</label>
                  <select className="hr-select" style={{ width: "100%" }} value={selectedOfferCandidate} onChange={e => setSelectedOfferCandidate(e.target.value)}>
                    <option value="">Choose a candidate...</option>
                    {offeredCandidates.map(c => <option key={c.id} value={c.id}>{c.studentName} ({c.studentEmail})</option>)}
                    {applicants.filter(a => a.status === "round3").map(c => <option key={c.id} value={c.id}>{c.studentName} (Round 3 complete)</option>)}
                  </select>
                </div>
                <div className="hr-grid-2" style={{ gap: 12 }}>
                  <div className="hr-form-group">
                    <label className="hr-form-label">Offered Salary</label>
                    <input className="hr-input" placeholder="₹6,00,000/year" value={offerConfig.salary} onChange={e => setOfferConfig(p => ({ ...p, salary: e.target.value }))} />
                  </div>
                  <div className="hr-form-group">
                    <label className="hr-form-label">Start Date</label>
                    <input type="date" className="hr-input" value={offerConfig.startDate} onChange={e => setOfferConfig(p => ({ ...p, startDate: e.target.value }))} />
                  </div>
                </div>
                <div className="hr-form-group">
                  <label className="hr-form-label">Notes to AI</label>
                  <textarea className="hr-textarea" rows={2} placeholder="Any special terms, conditions, or context for the AI..." value={offerConfig.notes} onChange={e => setOfferConfig(p => ({ ...p, notes: e.target.value }))} />
                </div>
                <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ alignSelf: "flex-start" }} disabled={generatingOffer || !selectedOfferCandidate} onClick={handleGenerateOffer}>
                  {generatingOffer ? <><RefreshCw size={12} className="spin" /> Drafting...</> : <><Sparkles size={12} /> Generate with AI</>}
                </button>
              </div>
            </div>

            {offers.map(offer => (
              <div key={offer.id} className="hr-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{offer.studentName}</div>
                    <div style={{ fontSize: 12, color: "var(--hr-slate)" }}>{offer.role} · {offer.salary}</div>
                  </div>
                  <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                    {getStatusBadge(offer.status)}
                    {offer.status === "draft" && (
                      <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => handleSendOffer(offer.id)}>
                        <Send size={12} /> Send Offer
                      </button>
                    )}
                  </div>
                </div>
                <div style={{ background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)", borderRadius: 8, padding: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 6 }}>{offer.subject}</div>
                  <pre style={{ fontSize: 11, color: "var(--hr-muted)", whiteSpace: "pre-wrap", fontFamily: "inherit", lineHeight: 1.6 }}>{offer.body?.slice(0, 500)}...</pre>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ─── SETTINGS ─── */}
        {activeTab === "settings" && (
          <div className="hr-grid-2" style={{ alignItems: "start" }}>
            <div className="hr-card">
              <div className="hr-card-title">Workspace Configuration</div>
              <div className="hr-col" style={{ gap: 14, marginTop: 12 }}>
                <div className="hr-form-group">
                  <label className="hr-form-label">Drive Title</label>
                  <input className="hr-input" value={wsTitle} onChange={e => setWsTitle(e.target.value)} />
                </div>
                <div className="hr-form-group">
                  <label className="hr-form-label">Status</label>
                  <select className="hr-select" style={{ width: "100%" }} value={wsStatus} onChange={e => setWsStatus(e.target.value)}>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                <button className="hr-btn hr-btn-primary hr-btn-sm" disabled={savingSettings} onClick={handleSaveSettings}>
                  {savingSettings ? "Saving..." : "Save Configuration"}
                </button>
              </div>
            </div>
            <div className="hr-card" style={{ border: "1px solid rgba(220,38,38,0.2)" }}>
              <div style={{ color: "#dc2626", fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Danger Zone</div>
              <p style={{ fontSize: 12.5, color: "var(--hr-muted)", lineHeight: 1.6, marginBottom: 16 }}>Permanently archive this hiring workspace and withdraw all outstanding assessments.</p>
              <button
                className="hr-btn hr-btn-danger hr-btn-sm"
                onClick={() => {
                  setConfirmDialog({
                    message: "Archive this recruitment drive?",
                    onConfirm: async () => {
                      try {
                        await apiClient.patch(`/hr/recruitments/${id}`, { status: "closed" });
                        navigate("/hr/recruitments");
                      } catch { showCustomAlert("Failed to archive drive"); }
                    }
                  });
                }}
              >
                Close & Archive Drive
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── CANDIDATE DRAWER ─── */}
      {drawer && selectedApplicant && (
        <>
          <div className="hr-overlay" onClick={() => setDrawer(false)} />
          <div className="hr-drawer" style={{ width: 520 }}>
            <div className="hr-drawer-header">
              <div className="hr-drawer-title">{selectedApplicant.studentName}</div>
              <button className="hr-drawer-close" onClick={() => setDrawer(false)}><X size={14} /></button>
            </div>
            <div className="hr-drawer-body">
              <div style={{ marginBottom: 18 }}>
                <div className="hr-card-title">Profile</div>
                <div style={{ fontSize: 13, color: "var(--hr-slate)", marginTop: 6, display: "flex", flexDirection: "column", gap: 4 }}>
                  <div><strong>Email:</strong> {selectedApplicant.studentEmail}</div>
                  <div><strong>Stage:</strong> {selectedApplicant.stageLabel || selectedApplicant.status}</div>
                  {selectedApplicant.mcqScore != null && <div><strong>MCQ Score:</strong> {selectedApplicant.mcqScore}%</div>}
                  {selectedApplicant.codingScore != null && <div><strong>Coding Score:</strong> {selectedApplicant.codingScore}%</div>}
                  {selectedApplicant.interviewScore != null && <div><strong>Interview Score:</strong> {selectedApplicant.interviewScore}%</div>}
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <div className="hr-card-title" style={{ marginBottom: 10 }}>Hiring Actions</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[
                    { label: "→ Round 1 MCQ", status: "round1", stageLabel: "MCQ Assessment", color: "" },
                    { label: "→ Round 2 Coding", status: "round2", stageLabel: "Coding Challenge", color: "" },
                    { label: "→ Round 3 Interview", status: "round3", stageLabel: "Technical Interview", color: "" },
                    { label: "Generate Offer", status: "offered", stageLabel: "Offer Generated", color: "hr-btn-success" },
                    { label: "Reject", status: "rejected", stageLabel: "Rejected", color: "hr-btn-danger" },
                  ].map(a => (
                    <button key={a.status} className={`hr-btn ${a.color || "hr-btn-secondary"} hr-btn-sm`} disabled={updatingStage} onClick={() => handleUpdateStage(selectedApplicant.id, a.status, a.stageLabel)}>
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="hr-card-title">Recruiter Notes ({selectedApplicant.recruiterNotes?.length || 0})</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                  {selectedApplicant.recruiterNotes?.map((n: any) => (
                    <div key={n.id} style={{ background: "rgba(15,23,42,0.02)", padding: 10, borderRadius: 8, border: "1px solid var(--hr-border)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 700, color: "var(--hr-slate)" }}>
                        <span>{n.author}</span><span>{n.date}</span>
                      </div>
                      <p style={{ fontSize: 12, color: "var(--hr-ink-muted)", marginTop: 4, margin: 0, fontStyle: "italic" }}>"{n.content}"</p>
                    </div>
                  ))}
                </div>
                <div className="hr-col" style={{ gap: 8, marginTop: 14 }}>
                  <textarea className="hr-textarea" placeholder="Log recruiter feedback..." value={noteContent} onChange={e => setNoteContent(e.target.value)} style={{ minHeight: 60 }} />
                  <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ alignSelf: "flex-end" }} disabled={savingNote} onClick={() => handleAddNote(selectedApplicant.id)}>
                    {savingNote ? "Saving..." : "Add Note"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ─── ROUND 1 MCQ CONFIG MODAL ─── */}
      {showR1ConfigModal && (
        <div className="hr-overlay" style={{ display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="hr-card" style={{ maxWidth: 640, width: "100%", maxHeight: "90vh", overflowY: "auto", margin: 20, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="hr-card-title">
                {r1Assessment?.status === "ended" ? "Restart & Configure MCQ Assessment" : "Configure MCQ Assessment"}
              </div>
              <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR1ConfigModal(false)}><X size={16} /></button>
            </div>
            
            <div className="hr-grid-2" style={{ gap: 12, marginBottom: 16 }}>
              {[
                { label: "Assessment Start Time", key: "startTime", type: "datetime-local" },
                { label: "Assessment End Time", key: "endTime", type: "datetime-local" },
              ].map(f => (
                <div key={f.key} className="hr-form-group">
                  <label className="hr-form-label">{f.label}</label>
                  <input type={f.type} className="hr-input" value={(r1Config as any)[f.key]} onChange={e => setR1Config(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="hr-form-group">
                <label className="hr-form-label">Duration (minutes)</label>
                <input type="number" className="hr-input" value={r1Config.durationMinutes} onChange={e => setR1Config(p => ({ ...p, durationMinutes: Number(e.target.value) }))} min={5} max={120} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Pass Mark (%)</label>
                <input type="number" className="hr-input" value={r1Config.passMarks} onChange={e => setR1Config(p => ({ ...p, passMarks: Number(e.target.value) }))} min={0} max={100} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Max Violations Before Auto-Submit</label>
                <input type="number" className="hr-input" value={r1Config.maxViolations} onChange={e => setR1Config(p => ({ ...p, maxViolations: Number(e.target.value) }))} min={1} max={10} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Number of Questions</label>
                <input
                  type="number" className="hr-input"
                  value={r1QuestionCount}
                  onChange={e => setR1QuestionCount(Math.max(5, Math.min(100, Number(e.target.value))))}
                  min={5} max={100}
                />
              </div>
            </div>
            {/* Aptitude breakdown info */}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 14px", background: "rgba(37,99,235,0.04)", border: "1px solid rgba(37,99,235,0.15)", borderRadius: 10, marginBottom: 16 }}>
              <Sparkles size={14} color="var(--hr-blue)" style={{ flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 12, color: "var(--hr-ink)", lineHeight: 1.6 }}>
                <strong>AI Question Breakdown:</strong>&nbsp;
                <span style={{ color: "var(--hr-blue)", fontWeight: 600 }}>{Math.ceil(r1QuestionCount * 0.8)} technical</span> questions based on the job description &amp; required skills, plus&nbsp;
                <span style={{ color: "#d97706", fontWeight: 600 }}>{Math.floor(r1QuestionCount * 0.2)} aptitude</span> questions (logical reasoning, verbal, quantitative).
              </div>
            </div>

            {/* Questions section inside modal */}
            {(!r1Assessment || r1Assessment.status === "draft") && (
              <div style={{ borderTop: "1px solid var(--hr-border)", paddingTop: 16, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div className="hr-form-label" style={{ margin: 0 }}>
                    Questions
                    {r1Questions.length > 0 && <span style={{ marginLeft: 8, color: "var(--hr-slate)", fontWeight: 400 }}>({r1Questions.length} generated)</span>}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={handleGenerateR1Questions} disabled={r1Generating}>
                      {r1Generating ? <><RefreshCw size={12} className="spin" /> Generating...</> : <><Sparkles size={12} /> {r1Questions.length > 0 ? `Regenerate ${r1QuestionCount} Questions` : `Generate ${r1QuestionCount} Questions`}</>}
                    </button>
                    {r1Questions.length > 0 && (
                      <button
                        className={`hr-btn hr-btn-sm ${r1Assessment?.questionsApproved ? "hr-btn-secondary" : "hr-btn-success"}`}
                        onClick={handleApproveR1Questions}
                        disabled={r1Saving || r1Assessment?.questionsApproved}
                      >
                        {r1Assessment?.questionsApproved ? <><Check size={12} /> Approved</> : <><Check size={12} /> Approve All Questions</>}
                      </button>
                    )}
                  </div>
                </div>
                {r1Questions.length > 0 && (
                  <div style={{ maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, paddingRight: 4 }}>
                    {r1Questions.map((q, i) => (
                      <MCQQuestionCard
                        key={q.id || i} question={q} index={i}
                        onEdit={(idx, updated) => setR1Questions(p => { const n = [...p]; n[idx] = updated; return n; })}
                        onRemove={(idx) => setR1Questions(p => p.filter((_, ii) => ii !== idx))}
                      />
                    ))}
                  </div>
                )}
                {r1Questions.length === 0 && (
                  <div style={{ padding: "20px", textAlign: "center", color: "var(--hr-slate)", fontSize: 13, border: "1px dashed var(--hr-border)", borderRadius: 8 }}>
                    Click "Generate {r1QuestionCount} Questions" to create AI-powered MCQ questions for this assessment.
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", borderTop: "1px solid var(--hr-border)", paddingTop: 16 }}>
              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR1ConfigModal(false)}>Close</button>
              {r1Assessment?.status === "ended" ? (
                <button className="hr-btn hr-btn-success hr-btn-sm" onClick={handleRestartR1Assessment} disabled={r1Saving}>
                  {r1Saving ? "Restarting..." : <><RotateCcw size={12} /> Restart & Activate</>}
                </button>
              ) : (
                <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => handleSaveR1Assessment(false)} disabled={r1Saving}>
                  {r1Saving ? "Saving..." : <><Check size={12} /> Save Configurations</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── ROUND 2 CODING CONFIG MODAL ─── */}
      {showR2ConfigModal && (
        <div className="hr-overlay" style={{ display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="hr-card" style={{ maxWidth: 640, width: "100%", maxHeight: "90vh", overflowY: "auto", margin: 20, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="hr-card-title">
                {r2Assessment?.status === "ended" ? "Restart & Configure Coding Assessment" : "Configure Coding Assessment"}
              </div>
              <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR2ConfigModal(false)}><X size={16} /></button>
            </div>
            
            <div className="hr-grid-2" style={{ gap: 12, marginBottom: 16 }}>
              {[{ label: "Start Time", key: "startTime" }, { label: "End Time", key: "endTime" }].map(f => (
                <div key={f.key} className="hr-form-group">
                  <label className="hr-form-label">{f.label}</label>
                  <input type="datetime-local" className="hr-input" value={(r2Config as any)[f.key]} onChange={e => setR2Config(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="hr-form-group">
                <label className="hr-form-label">Duration (minutes)</label>
                <input type="number" className="hr-input" value={r2Config.durationMinutes} onChange={e => setR2Config(p => ({ ...p, durationMinutes: Number(e.target.value) }))} min={10} max={240} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Pass Mark (%)</label>
                <input type="number" className="hr-input" value={r2Config.passMarks} onChange={e => setR2Config(p => ({ ...p, passMarks: Number(e.target.value) }))} min={0} max={100} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Number of Coding Problems</label>
                <input
                  type="number" className="hr-input"
                  value={r2QuestionCount}
                  onChange={e => setR2QuestionCount(Math.max(1, Math.min(10, Number(e.target.value))))}
                  min={1} max={10}
                />
              </div>
            </div>
            {/* AI info */}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start", padding: "10px 14px", background: "rgba(37,99,235,0.04)", border: "1px solid rgba(37,99,235,0.15)", borderRadius: 10, marginBottom: 16 }}>
              <Sparkles size={14} color="var(--hr-blue)" style={{ flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 12, color: "var(--hr-ink)", lineHeight: 1.6 }}>
                <strong>AI Generation:</strong>&nbsp;{r2QuestionCount} coding problem{r2QuestionCount !== 1 ? "s" : ""} will be generated based on the job description, preferred languages, and required skills. Each problem includes starter code in JavaScript, Python, C++, and Java.
              </div>
            </div>

            {/* Questions operations */}
            {(!r2Assessment || r2Assessment.status === "draft") && (
              <div style={{ borderTop: "1px solid var(--hr-border)", paddingTop: 16, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div className="hr-form-label" style={{ margin: 0 }}>
                    Coding Problems
                    {r2Questions.length > 0 && <span style={{ marginLeft: 8, color: "var(--hr-slate)", fontWeight: 400 }}>({r2Questions.length} generated)</span>}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={handleGenerateR2Questions} disabled={r2Generating}>
                      {r2Generating ? <><RefreshCw size={12} className="spin" /> Generating...</> : <><Sparkles size={12} /> {r2Questions.length > 0 ? `Regenerate ${r2QuestionCount} Problems` : `Generate ${r2QuestionCount} Problems`}</>}
                    </button>
                    {r2Questions.length > 0 && (
                      <button
                        className={`hr-btn hr-btn-sm ${r2Assessment?.questionsApproved ? "hr-btn-secondary" : "hr-btn-success"}`}
                        onClick={handleApproveR2Questions}
                        disabled={r2Saving || r2Assessment?.questionsApproved}
                      >
                        {r2Assessment?.questionsApproved ? <><Check size={12} /> Approved</> : <><Check size={12} /> Approve All Problems</>}
                      </button>
                    )}
                  </div>
                </div>
                {r2Questions.length > 0 && (
                  <div style={{ maxHeight: 320, overflowY: "auto", display: "flex", flexDirection: "column", gap: 8, paddingRight: 4 }}>
                    {r2Questions.map((q, i) => (
                      <CodingQuestionCard
                        key={q.id || i} question={q} index={i}
                        onRemove={(idx) => setR2Questions(p => p.filter((_, ii) => ii !== idx))}
                      />
                    ))}
                  </div>
                )}
                {r2Questions.length === 0 && (
                  <div style={{ padding: "20px", textAlign: "center", color: "var(--hr-slate)", fontSize: 13, border: "1px dashed var(--hr-border)", borderRadius: 8 }}>
                    Click "Generate {r2QuestionCount} Problems" to create AI-powered coding problems for this assessment.
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", borderTop: "1px solid var(--hr-border)", paddingTop: 16 }}>
              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR2ConfigModal(false)}>Close</button>
              {r2Assessment?.status === "ended" ? (
                <button className="hr-btn hr-btn-success hr-btn-sm" onClick={handleRestartR2Assessment} disabled={r2Saving}>
                  {r2Saving ? "Restarting..." : <><RotateCcw size={12} /> Restart & Activate</>}
                </button>
              ) : (
                <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => handleSaveR2Assessment(false)} disabled={r2Saving}>
                  {r2Saving ? "Saving..." : <><Check size={12} /> Save Configurations</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── ROUND 3 INTERVIEW CONFIG MODAL ─── */}
      {showR3ConfigModal && (
        <div className="hr-overlay" style={{ display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="hr-card" style={{ maxWidth: 640, width: "100%", maxHeight: "90vh", overflowY: "auto", margin: 20, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div className="hr-card-title">Schedule Interview Slot</div>
              <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setShowR3ConfigModal(false)}><X size={16} /></button>
            </div>
            
            <div className="hr-grid-2" style={{ gap: 12, marginBottom: 16 }}>
              <div className="hr-form-group">
                <label className="hr-form-label">Interview Date & Time</label>
                <input type="datetime-local" className="hr-input" value={scheduleForm.scheduledAt} onChange={e => setScheduleForm(p => ({ ...p, scheduledAt: e.target.value }))} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Duration (minutes)</label>
                <input type="number" className="hr-input" value={scheduleForm.durationMinutes} onChange={e => setScheduleForm(p => ({ ...p, durationMinutes: Number(e.target.value) }))} />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Interviewer Name</label>
                <input className="hr-input" placeholder="Jane Smith" value={scheduleForm.interviewerName} onChange={e => setScheduleForm(p => ({ ...p, interviewerName: e.target.value }))} />
              </div>
            </div>

            <div style={{ marginTop: 12, marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--hr-slate)", marginBottom: 8 }}>SELECT CANDIDATES FOR THIS SLOT</div>
              {r3Candidates.length === 0 ? (
                <p style={{ fontSize: 13, color: "var(--hr-slate)" }}>No candidates in Round 3 yet. Advance candidates from Round 2 first.</p>
              ) : (
                <div style={{ maxHeight: 200, overflowY: "auto", border: "1px solid var(--hr-border)", padding: 8, borderRadius: 8 }}>
                  {r3Candidates.map(c => (
                    <label key={c.id} style={{ display: "flex", gap: 8, alignItems: "center", padding: "6px 0", cursor: "pointer", fontSize: 13 }}>
                      <input type="checkbox" checked={selectedInterviewCandidates.includes(c.id)} onChange={e => setSelectedInterviewCandidates(p => e.target.checked ? [...p, c.id] : p.filter(x => x !== c.id))} />
                      <span style={{ fontWeight: 600 }}>{c.studentName}</span>
                      <span style={{ fontSize: 11, color: "var(--hr-slate)", marginLeft: 4 }}>({c.studentEmail})</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", borderTop: "1px solid var(--hr-border)", paddingTop: 16 }}>
              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setShowR3ConfigModal(false)}>Close</button>
              <button
                className="hr-btn hr-btn-primary hr-btn-sm"
                disabled={schedulingInterview || selectedInterviewCandidates.length === 0}
                onClick={async () => {
                  await handleScheduleInterviews();
                  setShowR3ConfigModal(false);
                }}
              >
                {schedulingInterview ? "Scheduling..." : `Schedule (${selectedInterviewCandidates.length} selected)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Evaluation modal */}
      {evaluatingInterview && (
        <>
          <div className="hr-overlay" onClick={() => setEvaluatingInterview(null)} />
          <div className="hr-drawer" style={{ width: 480 }}>
            <div className="hr-drawer-header">
              <div className="hr-drawer-title">Interview Evaluation</div>
              <button className="hr-drawer-close" onClick={() => setEvaluatingInterview(null)}><X size={14} /></button>
            </div>
            <div className="hr-drawer-body">
              {(() => {
                const iv = interviews.find(i => i.id === evaluatingInterview);
                return iv?.notes ? (
                  <div style={{ marginBottom: 16, padding: "10px 14px", background: "#f8fafc", border: "1px solid var(--hr-border)", borderRadius: 8, fontSize: 11.5, color: "var(--hr-ink)", whiteSpace: "pre-wrap" }}>
                    <strong style={{ color: "var(--hr-slate)", display: "block", marginBottom: 3 }}>Meeting Saved Notes:</strong>
                    {iv.notes}
                  </div>
                ) : null;
              })()}
              <div className="hr-col" style={{ gap: 0 }}>
                {[
                  { key: "communication", label: "Communication" },
                  { key: "technical", label: "Technical Knowledge" },
                  { key: "problemSolving", label: "Problem Solving" },
                  { key: "confidence", label: "Confidence" },
                  { key: "leadership", label: "Leadership Potential" },
                  { key: "overall", label: "Overall Impression" },
                ].map(f => (
                  <RatingStars key={f.key} label={f.label} value={(evaluation as any)[f.key]} onChange={v => setEvaluation(p => ({ ...p, [f.key]: v }))} />
                ))}
              </div>
              <div className="hr-form-group" style={{ marginTop: 14 }}>
                <label className="hr-form-label">Recommendation</label>
                <select className="hr-select" style={{ width: "100%" }} value={evaluation.recommendation} onChange={e => setEvaluation(p => ({ ...p, recommendation: e.target.value }))}>
                  <option value="">Select...</option>
                  <option value="strong_hire">Strong Hire</option>
                  <option value="hire">Hire</option>
                  <option value="maybe">Maybe</option>
                  <option value="no_hire">No Hire</option>
                </select>
              </div>
              <div className="hr-form-group" style={{ marginTop: 8 }}>
                <label className="hr-form-label">Notes</label>
                <textarea className="hr-textarea" rows={4} value={evaluation.notes} onChange={e => setEvaluation(p => ({ ...p, notes: e.target.value }))} placeholder="Candidate observations, strengths, concerns..." />
              </div>
              <button className="hr-btn hr-btn-primary hr-btn-sm" style={{ marginTop: 12 }} onClick={() => handleSubmitEvaluation(evaluatingInterview)}>
                <Check size={12} /> Submit Evaluation
              </button>
            </div>
          </div>
        </>
      )}

      {confirmDialog && (
        <div className="hr-overlay" style={{ display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
          <div className="hr-card" style={{ maxWidth: 400, width: "100%", padding: 24, textAlign: "center", margin: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: "var(--hr-ink)" }}>Confirm Action</div>
            <p style={{ fontSize: 13.5, color: "var(--hr-slate)", marginBottom: 24, lineHeight: 1.5 }}>{confirmDialog.message}</p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setConfirmDialog(null)}>Cancel</button>
              <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => { confirmDialog.onConfirm(); setConfirmDialog(null); }}>Confirm</button>
            </div>
          </div>
        </div>
      )}

      {alertMessage && (
        <div className="hr-overlay" style={{ display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
          <div className="hr-card" style={{ maxWidth: 400, width: "100%", padding: 24, textAlign: "center", margin: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: "var(--hr-ink)" }}>Notification</div>
            <p style={{ fontSize: 13.5, color: "var(--hr-slate)", marginBottom: 24, lineHeight: 1.5 }}>{alertMessage}</p>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={() => setAlertMessage(null)}>OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
