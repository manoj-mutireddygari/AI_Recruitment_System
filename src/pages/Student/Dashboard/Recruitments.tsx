import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import {
  GitBranch, X, CheckCircle, Clock, MapPin, Calendar,
  Code, MessageSquare, FileText, Video, Star, AlertTriangle
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

type RecruitStatus = "active" | "completed" | "rejected" | "paused";

interface Round {
  name: string;
  status: "done" | "current" | "upcoming" | "skipped";
  completedAt?: string;
  score?: string;
  note?: string;
}

interface Recruitment {
  id: string;
  company: string;
  role: string;
  location: string;
  appliedAt: string;
  status: RecruitStatus;
  currentStage: string;
  rounds: Round[];
  nextAction?: string;
  nextDeadline?: string;
  offerDetails?: string;
}

type TabKey = "active" | "completed" | "rejected";

const ROUND_ICONS: Record<string, React.ReactNode> = {
  "Resume Screening":     <FileText size={13} />,
  "MCQ Assessment":       <FileText size={13} />,
  "Coding Challenge":     <Code size={13} />,
  "Technical Interview":  <Video size={13} />,
  "HR Interview":         <MessageSquare size={13} />,
  "Offer":                <Star size={13} />,
};

function StageBar({ rounds }: { rounds: Round[] }) {
  return (
    <div className="sd-pipeline-bar">
      {rounds.map((r, i) => (
        <div
          key={i}
          className={`sd-pipeline-step ${r.status === "done" ? "done" : r.status === "current" ? "current" : "future"}`}
          title={r.name}
        />
      ))}
    </div>
  );
}

export default function Recruitments() {
  const [tab, setTab] = useState<TabKey>("active");
  const [selected, setSelected] = useState<Recruitment | null>(null);
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);
  const drawerRef = useRef<HTMLDivElement>(null);

  const fetchRecruitments = async () => {
    try {
      const response = await apiClient.get("/student/applications");
      if (response.data?.success) {
        const mapped = response.data.data.map((app: any) => {
          let mappedStatus: RecruitStatus = "active";
          if (app.status === "rejected") mappedStatus = "rejected";
          else if (["selected", "hired", "offered"].includes(app.status)) mappedStatus = "completed";

          // Generate rounds from timeline
          const rounds = (app.timeline || []).map((t: any) => ({
            name: t.label,
            status: t.status === "completed" ? "done" : t.status === "active" ? "current" : "upcoming",
            completedAt: t.date,
            note: t.desc
          }));

          return {
            id: app.id,
            company: app.companyName || app.company || "Company",
            role: app.role || "Job Position",
            location: app.location || "Remote",
            appliedAt: app.submittedDate || "Recently",
            status: mappedStatus,
            currentStage: app.stageLabel || "Applied",
            rounds: rounds,
            nextDeadline: app.deadline || "TBD"
          };
        });
        setRecruitments(mapped);
      }
    } catch (err) {
      console.error("Failed to load recruitments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruitments();
  }, []);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  }, [selected]);

  const filtered = recruitments.filter(r =>
    tab === "active" ? r.status === "active" || r.status === "paused" :
    tab === "completed" ? r.status === "completed" :
    r.status === "rejected"
  );

  const TABS: { key: TabKey; label: string }[] = [
    { key: "active",    label: "Active" },
    { key: "completed", label: "Completed" },
    { key: "rejected",  label: "Rejected" },
  ];

  const stageColor = (status: RecruitStatus) => {
    if (status === "active")    return { bg: "rgba(37,99,235,0.08)",  color: "#2563eb" };
    if (status === "completed") return { bg: "rgba(5,150,105,0.08)",  color: "#059669" };
    if (status === "rejected")  return { bg: "rgba(220,38,38,0.08)",  color: "#dc2626" };
    return                             { bg: "rgba(100,116,139,0.08)", color: "#64748b" };
  };

  return (
    <div className="sd-page">
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">My Recruitments</h1>
          <p className="sd-page-subtitle">Track all your active and past application pipelines in one place.</p>
        </div>
        <div style={{ fontSize: 12, color: "var(--sd-slate)", fontWeight: 500, padding: "8px 14px", background: "rgba(15,23,42,0.04)", borderRadius: 8 }}>
          {recruitments.filter(r => r.status === "active").length} active pipelines
        </div>
      </div>

      {/* Tabs */}
      <div className="sd-tab-bar">
        {TABS.map(t => (
          <button key={t.key} className={`sd-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--sd-slate)" }}>Loading recruitments...</div>
      ) : filtered.length === 0 ? (
        <div className="db-card">
          <div className="sd-empty-state">
            <div className="sd-empty-icon"><GitBranch size={22} /></div>
            <p className="sd-empty-title">
              {tab === "active" ? "No active applications" :
               tab === "completed" ? "No completed applications yet" :
               "No rejected applications"}
            </p>
            <p className="sd-empty-desc">
              Your recruitment cycles will be listed here. Complete tests and interviews to advance.
            </p>
          </div>
        </div>
      ) : (
        <div className="sd-flex-col" style={{ gap: 14 }}>
          {filtered.map(r => {
            const colors = stageColor(r.status);
            return (
              <div key={r.id} className="sd-job-card" onClick={() => setSelected(r)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <h3 style={{ fontSize: 15, fontWeight: 800, color: "var(--sd-ink)" }}>{r.role}</h3>
                    <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>{r.company} · {r.location}</div>
                  </div>
                  <span className="sd-badge" style={{ background: colors.bg, color: colors.color }}>
                    {r.currentStage}
                  </span>
                </div>

                <div style={{ margin: "14px 0" }}>
                  <StageBar rounds={r.rounds} />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "var(--sd-slate)" }}>
                  <span>Applied: {r.appliedAt}</span>
                  {r.nextDeadline && <span>Deadline: {r.nextDeadline}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Drawer */}
      {selected && (
        <>
          <div className="sd-drawer-overlay" onClick={() => setSelected(null)} />
          <div ref={drawerRef} className="sd-drawer">
            <div className="sd-drawer-header">
              <div className="sd-drawer-title">{selected.role}</div>
              <button className="sd-drawer-close" onClick={() => setSelected(null)}><X size={14} /></button>
            </div>
            <div className="sd-drawer-body">
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{selected.company}</div>
                <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>{selected.location}</div>
              </div>

              <div className="db-card db-card-sm">
                <div className="db-card-title">Hiring Timeline</div>
                <div className="sd-timeline" style={{ marginTop: 12 }}>
                  {selected.rounds.map((round, idx) => (
                    <div key={idx} className="sd-timeline-item">
                      <div className="sd-timeline-left">
                        <div className="sd-timeline-dot" style={{
                          background: round.status === "done" ? "rgba(5,150,105,0.08)" : round.status === "current" ? "rgba(37,99,235,0.08)" : "rgba(15,23,42,0.04)",
                          color: round.status === "done" ? "#059669" : round.status === "current" ? "var(--sd-blue)" : "var(--sd-slate)",
                          fontSize: 11
                        }}>{idx + 1}</div>
                        {idx < selected.rounds.length - 1 && <div className="sd-timeline-line" />}
                      </div>
                      <div className="sd-timeline-content">
                        <div className="sd-timeline-title">{round.name}</div>
                        {round.note && <p style={{ fontSize: 11, color: "var(--sd-slate)", marginTop: 2 }}>{round.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
