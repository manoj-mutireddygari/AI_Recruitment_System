import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import {
  Search, MailOpen, GitBranch, FileText,
  Bell, TrendingUp, Clock, CheckCircle, RefreshCw, ArrowRight
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

const QUICK_LINKS = [
  { label: "Browse Open Jobs",      path: "/student/join",         icon: Search,    bg: "rgba(37,99,235,0.08)",  color: "#2563eb",  desc: "Find and apply to open positions" },
  { label: "View Invitations",       path: "/student/invitations",  icon: MailOpen,  bg: "rgba(124,58,237,0.08)", color: "#7c3aed",  desc: "Recruiter invites awaiting your response" },
  { label: "Track Recruitments",     path: "/student/recruitments", icon: GitBranch, bg: "rgba(5,150,105,0.08)",  color: "#059669",  desc: "Monitor your active application pipelines" },
  { label: "Manage Documents",       path: "/student/documents",    icon: FileText,  bg: "rgba(217,119,6,0.08)",  color: "#d97706",  desc: "Upload resume, certificates, transcripts" },
];

const METRIC_DEFS = [
  { key: "activeRecruitments", label: "Active Recruitments",  icon: GitBranch,  bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  { key: "pendingInvitations", label: "Pending Invitations",  icon: MailOpen,   bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  { key: "openPositions",      label: "Open Positions",       icon: Search,     bg: "rgba(5,150,105,0.08)",  color: "#059669" },
  { key: "documentsUploaded",  label: "Documents Uploaded",   icon: FileText,   bg: "rgba(217,119,6,0.08)",  color: "#d97706" },
];

export default function DashboardHome() {
  const cardsRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<any>({
    activeRecruitments: 0,
    pendingInvitations: 0,
    openPositions: 0,
    documentsUploaded: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await apiClient.get("/student/dashboard/summary");
      if (response.data?.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch student dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (loading || !cardsRef.current) return;
    gsap.fromTo(
      cardsRef.current.querySelectorAll(".sd-metric-card, .sd-job-card"),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: "power2.out" }
    );
    gsap.fromTo(".sd-page-header", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power2.out" });
  }, [loading]);

  return (
    <div className="sd-page">
      {/* Page Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Command Center</h1>
          <p className="sd-page-subtitle">Your complete hiring journey overview — from applications to offers.</p>
        </div>
        <button
          className="sd-btn sd-btn-secondary sd-btn-sm"
          id="refresh-student-dashboard-btn"
          style={{ gap: 6 }}
          onClick={() => { fetchStats(); }}
        >
          <RefreshCw size={13} />
          Refresh
        </button>
      </div>

      {/* Metric Cards */}
      <div ref={cardsRef} className="sd-metrics-grid">
        {METRIC_DEFS.map(m => (
          <div className="sd-metric-card" key={m.label}>
            <div className="sd-metric-row">
              <span className="sd-metric-label">{m.label}</span>
              <div className="sd-metric-icon" style={{ background: m.bg }}>
                <m.icon size={15} color={m.color} />
              </div>
            </div>
            <p style={{ fontSize: 28, fontWeight: 800, color: "var(--sd-ink)", margin: "12px 0 0 0", letterSpacing: "-0.03em" }}>
              {loading ? "..." : stats[m.key]}
            </p>
          </div>
        ))}
      </div>

      {/* Middle Row */}
      <div className="sd-grid-2" style={{ marginBottom: 24, alignItems: "start" }}>

        {/* Quick Actions */}
        <div className="db-card">
          <div className="sd-section-header">
            <span className="sd-section-title">Quick Actions</span>
          </div>
          <div className="sd-flex-col" style={{ gap: 10 }}>
            {QUICK_LINKS.map(link => (
              <Link key={link.path} to={link.path} style={{ textDecoration: "none" }}>
                <div
                  style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "12px 14px",
                    background: "rgba(15,23,42,0.02)",
                    border: "1px solid var(--sd-border)",
                    borderRadius: 10,
                    cursor: "pointer",
                    transition: "background 0.15s, border-color 0.15s",
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = link.bg)}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(15,23,42,0.02)")}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: link.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <link.icon size={17} color={link.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--sd-ink)" }}>{link.label}</div>
                    <div style={{ fontSize: 11.5, color: "var(--sd-slate)", marginTop: 1 }}>{link.desc}</div>
                  </div>
                  <ArrowRight size={13} color="var(--sd-slate)" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Hiring Journey */}
        <div className="db-card">
          <div className="sd-section-header">
            <span className="sd-section-title">Your Hiring Journey</span>
            <Link to="/student/recruitments" className="sd-section-action">View All →</Link>
          </div>
          <div className="sd-empty-state" style={{ padding: "32px 0" }}>
            <div className="sd-empty-icon">
              <TrendingUp size={22} />
            </div>
            <p className="sd-empty-title">No active recruitments yet</p>
            <p className="sd-empty-desc">
              Once you apply to positions or accept invitations, your recruitment pipelines will appear here with stage-by-stage progress.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "center" }}>
              <Link to="/student/join" className="sd-btn sd-btn-primary sd-btn-sm" id="browse-jobs-cta-btn">
                Browse Open Jobs
              </Link>
              <Link to="/student/invitations" className="sd-btn sd-btn-secondary sd-btn-sm" id="view-invitations-cta-btn">
                View Invitations
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="sd-grid-2" style={{ alignItems: "start" }}>

        {/* Recent Activity */}
        <div className="db-card">
          <div className="sd-section-header">
            <span className="sd-section-title">Recent Activity</span>
          </div>
          <div className="sd-empty-state" style={{ padding: "32px 0" }}>
            <div className="sd-empty-icon" style={{ background: "rgba(100,116,139,0.08)", color: "var(--sd-slate)" }}>
              <Clock size={22} />
            </div>
            <p className="sd-empty-title">No activity recorded yet</p>
            <p className="sd-empty-desc">
              Application events, assessment invites, interview schedules, and offer updates will appear here.
            </p>
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="db-card">
          <div className="sd-section-header">
            <span className="sd-section-title">Upcoming Deadlines</span>
            <Link to="/student/recruitments" className="sd-section-action">View All →</Link>
          </div>
          <div className="sd-empty-state" style={{ padding: "32px 0" }}>
            <div className="sd-empty-icon" style={{ background: "rgba(217,119,6,0.08)", color: "#d97706" }}>
              <Bell size={22} />
            </div>
            <p className="sd-empty-title">No upcoming deadlines</p>
            <p className="sd-empty-desc">
              Assessment deadlines and interview schedules from your active recruitments will appear here.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
