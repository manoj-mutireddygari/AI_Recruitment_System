import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { 
  ArrowLeft, 
  MapPin, 
  IndianRupee, 
  Calendar, 
  FileText, 
  Lock, 
  User, 
  Play 
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface PipelineStep {
  label: string;
  desc: string;
  status: "completed" | "active" | "locked";
  date?: string;
  actionText?: string;
  actionPath?: string;
}

interface ApplicationData {
  id: string;
  role: string;
  company: string;
  companyName?: string;
  location: string;
  salary: string;
  submittedDate: string;
  timeline: PipelineStep[];
  recruiterNotes: { id: string; author: string; content: string; date: string }[];
  documents: { name: string; size: string }[];
}

export default function ApplicationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState<ApplicationData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDetails = async () => {
    try {
      const response = await apiClient.get(`/student/applications/${id}`);
      if (response.data?.success) {
        const d = response.data.data;
        setApp({
          id: d.id,
          role: d.role || "Job Position",
          company: d.companyName || d.company || "Company",
          location: d.location || "Remote",
          salary: d.salary || "Not Specified",
          submittedDate: d.submittedDate || "Recently",
          timeline: d.timeline || [],
          recruiterNotes: d.recruiterNotes || [],
          documents: d.documents || []
        });
      }
    } catch (err) {
      console.error("Failed to load application details:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  useEffect(() => {
    if (loading || !app) return;
    gsap.fromTo(
      ".timeline-anim-item",
      { x: -16, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, stagger: 0.1, ease: "power2.out" }
    );
  }, [loading, app]);

  if (loading) {
    return <div style={{ textAlign: "center", padding: 60, color: "var(--sd-slate)" }}>Loading pipeline...</div>;
  }

  if (!app) {
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <h3>Application not found</h3>
        <Link to="/student/applications" style={{ color: "var(--blue)", fontWeight: 600 }}>Back to Applications</Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Back button and title */}
      <div>
        <Link to="/student/applications" style={{ display: "inline-flex", alignItems: "center", gap: "6px", color: "var(--muted)", textDecoration: "none", fontSize: "13px", fontWeight: "600", marginBottom: "16px" }}>
          <ArrowLeft size={14} /> Back to Applications
        </Link>
        <div className="viewport-header" style={{ borderBottom: "none", paddingBottom: "0" }}>
          <div className="viewport-header-title">
            <h1 style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {app.role}
              <span className="status-badge round2" style={{ fontSize: "11px", fontWeight: "700" }}>
                {app.company}
              </span>
            </h1>
            <div style={{ display: "flex", gap: "16px", fontSize: "13px", color: "var(--muted)", fontWeight: "500", marginTop: "6px" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><MapPin size={13} /> {app.location}</span>
              <span>•</span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><IndianRupee size={13} /> {app.salary}</span>
              <span>•</span>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}><Calendar size={13} /> Applied: {app.submittedDate}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Layout Grid */}
      <div className="dashboard-grid-3">
        {/* Left Side: Dynamic Pipeline Timeline */}
        <section className="db-card" aria-labelledby="pipeline-timeline-title">
          <h2 id="pipeline-timeline-title" className="db-card-title">Hiring Pipeline Progress</h2>
          
          <div className="db-timeline">
            {app.timeline.map((step, idx) => (
              <div 
                key={idx} 
                className={`db-timeline-item timeline-anim-item ${step.status === "completed" ? "is-completed" : step.status === "active" ? "is-active" : ""}`}
                style={{ paddingLeft: "12px" }}
              >
                <div className="db-timeline-circle" />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "16px" }}>
                  <div style={{ flex: 1 }}>
                    <h3 style={{ fontSize: "14px", fontWeight: "700", margin: "0 0 4px 0", color: step.status === "locked" ? "var(--muted)" : "var(--ink)", display: "flex", alignItems: "center", gap: "6px" }}>
                      {step.label}
                      {step.status === "locked" && <Lock size={12} style={{ color: "var(--muted)" }} />}
                    </h3>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "0 0 8px 0", lineHeight: "1.4" }}>
                      {step.desc}
                    </p>
                    {step.date && (
                      <span style={{ fontSize: "10px", color: "var(--muted)", fontWeight: "600" }}>{step.date}</span>
                    )}
                  </div>
                  
                  {/* Action button triggers for Active status */}
                  {step.status === "active" && step.actionText && step.actionPath && (
                    <button 
                      onClick={() => navigate(step.actionPath!, { state: { appId: app.id } })}
                      className="auth-btn-primary magnetic"
                      style={{ fontSize: "11px", padding: "8px 14px", borderRadius: "8px", height: "auto", flexShrink: 0 }}
                    >
                      <Play size={10} fill="currentColor" /> {step.actionText}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Side Info Panels (Recruiter Notes & Shared Documents) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Recruiter Notes */}
          <section className="db-card" aria-labelledby="recruiter-notes-title">
            <h2 id="recruiter-notes-title" className="db-card-title">Recruiter Logs</h2>
            {app.recruiterNotes.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>No recruiter notes logged yet.</p>
            ) : (
              app.recruiterNotes.map((note) => (
                <div key={note.id} style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: 14 }}>
                  <div className="action-item-icon" style={{ background: "rgba(124, 92, 246, 0.08)", color: "var(--violet)", width: "32px", height: "32px" }}>
                    <User size={16} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "12px", margin: "0 0 2px 0", fontWeight: "700", color: "var(--ink)" }}>{note.author}</h4>
                    <span style={{ fontSize: "10px", color: "var(--muted)", fontWeight: "600", display: "block", marginBottom: "6px" }}>{note.date}</span>
                    <p style={{ fontSize: "12px", color: "var(--muted)", margin: "0", lineHeight: "1.5", fontStyle: "italic" }}>
                      "{note.content}"
                    </p>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Shared Documents */}
          <section className="db-card" aria-labelledby="app-docs-title">
            <h2 id="app-docs-title" className="db-card-title">Shared Documents</h2>
            {app.documents.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--muted)", fontStyle: "italic" }}>No documents uploaded for this application.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {app.documents.map((doc, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: "8px", background: "rgba(15,23,42,0.02)", border: "1px solid rgba(15,23,42,0.04)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
                      <FileText size={16} style={{ color: "var(--blue)", flexShrink: 0 }} />
                      <span style={{ fontSize: "12px", fontWeight: "600", color: "var(--ink)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {doc.name}
                      </span>
                    </div>
                    <span style={{ fontSize: "10px", color: "var(--muted)", fontWeight: "600", flexShrink: 0 }}>
                      {doc.size}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
