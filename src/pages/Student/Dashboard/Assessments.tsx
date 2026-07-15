/**
 * Assessments – Student Assessment Hub
 *
 * Displays all assessments available to this student:
 *  - Loaded from backend with eligibility enforcement
 *  - Shows window status: Not Started / Available Now / Closed / Completed
 *  - HR-controlled result visibility
 *  - Links to MCQ and Coding assessment pages
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  CheckSquare, CheckCircle, Code2, Clock, Calendar, ShieldAlert,
  Trophy, Lock, Play, ChevronRight, AlertTriangle, RefreshCw
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface Assessment {
  id: string;
  title: string;
  round: "round1" | "round2" | "round3";
  status: string;             // active | paused | ended | draft
  startTime: string | null;
  endTime: string | null;
  durationMinutes: number;
  applicationId: string;
  companyName: string;
  role: string;
  submissionStatus: string;   // not_started | in_progress | submitted
  submissionId: string | null;
  score: number | null;       // only set if HR published results
  passed: boolean | null;
}

function getWindowStatus(assessment: Assessment): "locked" | "open" | "paused" | "closed" | "submitted" {
  if (assessment.submissionStatus === "submitted") return "submitted";
  if (assessment.status === "paused") return "paused";
  if (assessment.status === "ended" || assessment.status === "cancelled") return "closed";

  const now = Date.now();
  if (assessment.startTime && now < new Date(assessment.startTime).getTime()) return "locked";
  if (assessment.endTime && now > new Date(assessment.endTime).getTime()) return "closed";

  return "open";
}

function WindowBadge({ status }: { status: ReturnType<typeof getWindowStatus> }) {
  if (status === "open") return <span className="sd-badge active">Available Now</span>;
  if (status === "paused") return <span className="sd-badge warning">Paused by HR</span>;
  if (status === "locked") return <span className="sd-badge info" style={{ background: "rgba(99,102,241,0.08)", color: "#6366f1" }}>Not Yet Available</span>;
  if (status === "submitted") return <span className="sd-badge active" style={{ background: "rgba(22,163,74,0.08)" }}>Submitted</span>;
  return <span className="sd-badge inactive">Closed</span>;
}

function RoundIcon({ round }: { round: string }) {
  if (round === "round1") return <CheckSquare size={16} />;
  if (round === "round2") return <Code2 size={16} />;
  return <ShieldAlert size={16} />;
}

export default function Assessments() {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchAssessments = async () => {
    try {
      setRefreshing(true);
      const res = await apiClient.get("/student/assessments");
      if (res.data?.success) {
        setAssessments(res.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Failed to load assessments.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchAssessments(); }, []);

  const handleStartAssessment = (assessment: Assessment) => {
    const windowStatus = getWindowStatus(assessment);
    if (windowStatus === "locked") { alert("This assessment is not yet available. Please check the scheduled start time."); return; }
    if (windowStatus === "closed") { alert("The assessment window has closed."); return; }
    if (windowStatus === "paused") { alert("This assessment has been temporarily paused by the HR team. Please try again shortly."); return; }
    if (windowStatus === "submitted") { alert("You have already submitted this assessment."); return; }

    if (assessment.round === "round1") {
      navigate("/student/mcq-test", {
        state: {
          assessmentId: assessment.id,
          applicationId: assessment.applicationId,
          submissionId: assessment.submissionId || undefined,
        }
      });
    } else if (assessment.round === "round2") {
      navigate("/student/coding-challenges", {
        state: {
          assessmentId: assessment.id,
          applicationId: assessment.applicationId,
          submissionId: assessment.submissionId || undefined,
        }
      });
    }
  };

  const sandboxMCQ = () => navigate("/student/mcq-test", { state: { isSandbox: true } });
  const sandboxCode = () => navigate("/student/coding-challenges", { state: { isSandbox: true } });

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: 16 }}>
        <div className="auth-loading-spinner" />
        <p style={{ color: "var(--sd-slate)", fontSize: 13 }}>Loading your assessments...</p>
      </div>
    );
  }

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Assessments</h1>
          <p className="sd-page-subtitle">Your active and completed assessment windows</p>
        </div>
        <button onClick={fetchAssessments} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ gap: 6 }} disabled={refreshing}>
          <RefreshCw size={13} className={refreshing ? "spin" : ""} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 10, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", marginBottom: 20 }}>
          <AlertTriangle size={16} color="#dc2626" />
          <span style={{ fontSize: 13, color: "#dc2626", fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {/* Active Assessments */}
      {assessments.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 32 }}>
          {assessments.map(assessment => {
            const windowStatus = getWindowStatus(assessment);

            return (
              <div key={assessment.id} className="db-card" style={{ padding: 20 }}>
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  {/* Round Icon */}
                  <div style={{
                    width: 44, height: 44, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: assessment.round === "round1" ? "rgba(37,99,235,0.08)" : assessment.round === "round2" ? "rgba(99,102,241,0.08)" : "rgba(5,150,105,0.08)",
                    color: assessment.round === "round1" ? "var(--sd-blue)" : assessment.round === "round2" ? "var(--sd-purple)" : "var(--sd-green)",
                  }}>
                    <RoundIcon round={assessment.round} />
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--sd-ink)" }}>{assessment.title}</div>
                        <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>
                          {assessment.companyName} · {assessment.role}
                        </div>
                      </div>
                      <WindowBadge status={windowStatus} />
                    </div>

                    <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--sd-slate)", marginTop: 4 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Clock size={12} /> {assessment.durationMinutes} min
                      </span>
                      {assessment.startTime && (
                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Calendar size={12} />
                          Opens: {new Date(assessment.startTime).toLocaleString()}
                        </span>
                      )}
                      {assessment.endTime && (
                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                          <Calendar size={12} />
                          Closes: {new Date(assessment.endTime).toLocaleString()}
                        </span>
                      )}
                    </div>

                    {/* Score (if published) */}
                    {assessment.score !== null && (
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 6, padding: "8px 12px", background: "rgba(5,150,105,0.04)", borderRadius: 8, width: "fit-content" }}>
                        <Trophy size={14} color={assessment.passed ? "#059669" : "#dc2626"} />
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: assessment.passed ? "#059669" : "#dc2626" }}>
                          {assessment.score}% — {assessment.passed ? "Passed" : "Did not meet pass mark"}
                        </span>
                      </div>
                    )}

                    {/* CTA */}
                    <div style={{ marginTop: 8 }}>
                      {windowStatus === "submitted" ? (
                        <span style={{ fontSize: 12, color: "#059669", fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                          <CheckCircle size={12} /> Submitted
                          {assessment.score === null && " · Results pending review"}
                        </span>
                      ) : windowStatus === "open" ? (
                        <button
                          onClick={() => handleStartAssessment(assessment)}
                          className="sd-btn sd-btn-primary sd-btn-sm"
                          style={{ gap: 6 }}
                        >
                          <Play size={12} fill="currentColor" />
                          {assessment.submissionStatus === "in_progress" ? "Resume Assessment" : "Start Assessment"}
                        </button>
                      ) : windowStatus === "locked" ? (
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--sd-slate)" }}>
                          <Lock size={12} /> Scheduled to start at {assessment.startTime ? new Date(assessment.startTime).toLocaleString() : "TBD"}
                        </span>
                      ) : windowStatus === "paused" ? (
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--sd-amber)" }}>
                          <AlertTriangle size={12} /> Assessment temporarily paused by recruiter.
                        </span>
                      ) : (
                        <span style={{ fontSize: 12, color: "var(--sd-slate)" }}>
                          Assessment window closed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="db-card" style={{ padding: "48px 20px", marginBottom: 32 }}>
          <div className="sd-empty-state">
            <div className="sd-empty-icon">
              <CheckSquare size={22} />
            </div>
            <p className="sd-empty-title">No Active Assessments</p>
            <p className="sd-empty-desc">
              No assessments are scheduled for you right now. Once an HR team starts a round for a role you applied to, it will appear here.
            </p>
          </div>
        </div>
      )}

      {/* Sandbox Practice */}
      <div>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 14px 0", color: "var(--sd-ink)" }}>Practice Mode</h2>
        <div className="sd-grid-2">
          <div className="db-card" style={{ padding: 20 }}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: "rgba(37,99,235,0.08)", color: "var(--sd-blue)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <CheckSquare size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sd-ink)" }}>MCQ Practice</div>
                <p style={{ fontSize: 12, color: "var(--sd-slate)", lineHeight: 1.5, margin: "4px 0 12px 0" }}>
                  Practice with sample aptitude questions. No timer or proctoring enforcement.
                </p>
                <button onClick={sandboxMCQ} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ gap: 4 }}>
                  Practice MCQ <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
          <div className="db-card" style={{ padding: 20 }}>
            <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 8, background: "rgba(124,58,237,0.08)", color: "var(--sd-purple)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Code2 size={18} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sd-ink)" }}>Coding Practice</div>
                <p style={{ fontSize: 12, color: "var(--sd-slate)", lineHeight: 1.5, margin: "4px 0 12px 0" }}>
                  Solve sample algorithmic challenges locally on the built-in scratchpad.
                </p>
                <button onClick={sandboxCode} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ gap: 4 }}>
                  Practice Coding <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
