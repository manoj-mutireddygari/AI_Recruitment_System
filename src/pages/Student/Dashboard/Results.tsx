/**
 * Results – Student Assessment Results Dashboard
 *
 * Shows MCQ, Coding, and Interview scores across all applications.
 * Results only visible when HR has published them (score !== null).
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Trophy, CheckSquare, Code2, MessageSquare,
  Clock, CheckCircle2, XCircle, BarChart2, Info
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface ApplicationResult {
  id: string;
  role: string;
  companyName: string;
  status: string;
  stageLabel: string;
  mcqScore: number | null;
  mcqPassed: boolean | null;
  mcqShared?: boolean | null;
  codingScore: number | null;
  codingPassed: boolean | null;
  codingShared?: boolean | null;
  interviewScore: number | null;
  interviewEvaluation: any;
  interviewShared?: boolean | null;
  submittedDate: string;
}

export default function Results() {
  const [results, setResults] = useState<ApplicationResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await apiClient.get("/student/applications");
        if (res.data?.success) {
          setResults(res.data.data || []);
        }
      } catch (err) {
        console.error("Failed to load results:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="auth-loading-spinner" />
      </div>
    );
  }

  const hasAnyScores = results.some(r =>
    (r.mcqScore !== null && r.mcqShared === true) ||
    (r.codingScore !== null && r.codingShared === true) ||
    (r.interviewScore !== null && r.interviewShared === true)
  );

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">My Results</h1>
          <p className="sd-page-subtitle">Assessment scores and evaluation outcomes</p>
        </div>
      </div>

      {!hasAnyScores ? (
        <div className="db-card" style={{ padding: "48px 20px" }}>
          <div className="sd-empty-state">
            <div className="sd-empty-icon" style={{ background: "rgba(99,102,241,0.08)", color: "var(--sd-purple)" }}>
              <BarChart2 size={24} />
            </div>
            <p className="sd-empty-title">Results Not Yet Available</p>
            <p className="sd-empty-desc">
              Your assessment results will appear here once the HR team reviews and shares them. Check back after completing your assessments.
            </p>
            <Link to="/student/assessments" className="sd-btn sd-btn-primary" style={{ textDecoration: "none", marginTop: 12 }}>
              Go to Assessments
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 24 }}>
          {results.map(app => {
            const hasScores =
              (app.mcqScore !== null && app.mcqShared === true) ||
              (app.codingScore !== null && app.codingShared === true) ||
              (app.interviewScore !== null && app.interviewShared === true);
            if (!hasScores) return null;

            return (
              <div key={app.id} className="db-card" style={{ padding: 20 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 700, color: "var(--sd-ink)" }}>{app.role}</div>
                    <div style={{ fontSize: 13, color: "var(--sd-slate)", marginTop: 2 }}>{app.companyName}</div>
                  </div>
                  <span className={`sd-badge ${app.status === "hired" ? "active" : app.status === "rejected" ? "inactive" : "warning"}`}>
                    {app.stageLabel || app.status}
                  </span>
                </div>

                <div className="sd-grid-3" style={{ gap: 16 }}>
                  {/* MCQ Score */}
                  <div style={{ padding: "14px 16px", background: "rgba(37,99,235,0.02)", borderRadius: 10, border: "1px solid var(--sd-border)" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                      <CheckSquare size={13} color="var(--sd-blue)" />
                      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--sd-blue)", textTransform: "uppercase" }}>Round 1 – MCQ</span>
                    </div>
                    {app.mcqScore !== null && app.mcqShared === true ? (
                      <>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--sd-ink)" }}>{app.mcqScore}%</div>
                        <div style={{ display: "flex", gap: 4, alignItems: "center", marginTop: 4 }}>
                          {app.mcqPassed ? (
                            <><CheckCircle2 size={11} color="#059669" /><span style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>Passed</span></>
                          ) : (
                            <><XCircle size={11} color="#dc2626" /><span style={{ fontSize: 11, color: "#dc2626", fontWeight: 700 }}>Did not pass</span></>
                          )}
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: "var(--sd-slate)", display: "flex", gap: 6, alignItems: "center" }}>
                        <Clock size={12} /> Pending review
                      </div>
                    )}
                  </div>

                  {/* Coding Score */}
                  <div style={{ padding: "14px 16px", background: "rgba(124,58,237,0.02)", borderRadius: 10, border: "1px solid var(--sd-border)" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                      <Code2 size={13} color="var(--sd-purple)" />
                      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--sd-purple)", textTransform: "uppercase" }}>Round 2 – Coding</span>
                    </div>
                    {app.codingScore !== null && app.codingShared === true ? (
                      <>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--sd-ink)" }}>{app.codingScore}%</div>
                        <div style={{ display: "flex", gap: 4, alignItems: "center", marginTop: 4 }}>
                          {app.codingPassed ? (
                            <><CheckCircle2 size={11} color="#059669" /><span style={{ fontSize: 11, color: "#059669", fontWeight: 700 }}>Passed</span></>
                          ) : (
                            <><XCircle size={11} color="#dc2626" /><span style={{ fontSize: 11, color: "#dc2626", fontWeight: 700 }}>Did not pass</span></>
                          )}
                        </div>
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: "var(--sd-slate)", display: "flex", gap: 6, alignItems: "center" }}>
                        <Clock size={12} /> Pending review
                      </div>
                    )}
                  </div>

                  {/* Interview Score */}
                  <div style={{ padding: "14px 16px", background: "rgba(5,150,105,0.02)", borderRadius: 10, border: "1px solid var(--sd-border)" }}>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                      <MessageSquare size={13} color="var(--sd-green)" />
                      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--sd-green)", textTransform: "uppercase" }}>Round 3 – Interview</span>
                    </div>
                    {app.interviewScore !== null && app.interviewShared === true ? (
                      <>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--sd-ink)" }}>{app.interviewScore}%</div>
                        {app.interviewEvaluation?.recommendation && (
                          <div style={{ fontSize: 11, color: "var(--sd-slate)", marginTop: 4, textTransform: "capitalize" }}>
                            {app.interviewEvaluation.recommendation.replace("_", " ")}
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ fontSize: 12, color: "var(--sd-slate)", display: "flex", gap: 6, alignItems: "center" }}>
                        <Clock size={12} /> Pending evaluation
                      </div>
                    )}
                  </div>
                </div>

                {/* Overall progress bar */}
                <div style={{ marginTop: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--sd-slate)", marginBottom: 6 }}>
                    <span>Rounds Completed</span>
                    <span>
                      {[app.mcqShared, app.codingShared, app.interviewShared].filter(s => s === true).length} / 3 rounds scored
                    </span>
                  </div>
                  <div style={{ height: 6, background: "rgba(15,23,42,0.05)", borderRadius: 99 }}>
                    <div style={{
                      width: `${([app.mcqShared, app.codingShared, app.interviewShared].filter(s => s === true).length / 3) * 100}%`,
                      height: "100%",
                      background: "linear-gradient(90deg, var(--sd-blue), var(--sd-purple))",
                      borderRadius: 99,
                      transition: "width 0.4s ease",
                    }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ background: "rgba(37,99,235,0.04)", border: "1px solid rgba(37,99,235,0.12)", borderRadius: 10, padding: "12px 16px", display: "flex", gap: 10, alignItems: "start" }}>
        <Info size={15} color="var(--sd-blue)" style={{ flexShrink: 0, marginTop: 1 }} />
        <p style={{ fontSize: 12.5, color: "var(--sd-slate)", lineHeight: 1.6, margin: 0 }}>
          Results are published by the recruitment team after review. Scores will appear here once they are officially released. Contact your drive coordinator if you have questions.
        </p>
      </div>
    </div>
  );
}
