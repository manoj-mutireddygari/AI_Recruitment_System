import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import {
  Briefcase, Users, PlusCircle, Clock, CheckCircle,
  MailOpen, RefreshCw, ArrowRight, Bell, Calendar, Activity
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

const METRIC_DEFS = [
  { key: "activeRecruitments", label: "Active Recruitments",  icon: Briefcase,     bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  { key: "totalApplications",  label: "Total Applications",   icon: Users,          bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  { key: "inScreening",        label: "In Screening",         icon: Activity,       bg: "rgba(217,119,6,0.08)",  color: "#d97706" },
  { key: "inMCQ",              label: "In MCQ Round",         icon: CheckCircle,    bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  { key: "inCoding",           label: "In Coding Round",      icon: Activity,       bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  { key: "inInterview",        label: "In Interview",         icon: Calendar,       bg: "rgba(5,150,105,0.08)",  color: "#059669" },
  { key: "offersPending",      label: "Offers Pending",       icon: MailOpen,       bg: "rgba(217,119,6,0.08)",  color: "#d97706" },
  { key: "hired",              label: "Hired",                icon: CheckCircle,    bg: "rgba(5,150,105,0.08)",  color: "#059669" },
];

const QUICK_ACTIONS = [
  { label: "Create New Recruitment", path: "/hr/create-recruitment", icon: PlusCircle, bg: "rgba(37,99,235,0.08)",  color: "#2563eb",  desc: "Launch a new hiring drive" },
  { label: "View All Recruitments",  path: "/hr/recruitments",       icon: Briefcase,  bg: "rgba(124,58,237,0.08)", color: "#7c3aed",  desc: "Manage active and past drives" },
  { label: "Candidate Database",     path: "/hr/candidates",         icon: Users,      bg: "rgba(5,150,105,0.08)",  color: "#059669",  desc: "Search across all applicants" },
  { label: "Manage Templates",       path: "/hr/templates",          icon: Activity,   bg: "rgba(217,119,6,0.08)",  color: "#d97706",  desc: "JD, email & offer templates" },
];

export default function HRDashboardHome() {
  const ref = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<any>({
    activeRecruitments: 0,
    totalApplications: 0,
    inScreening: 0,
    inMCQ: 0,
    inCoding: 0,
    inInterview: 0,
    offersPending: 0,
    hired: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const response = await apiClient.get("/hr/dashboard/summary");
      if (response.data?.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load HR dashboard stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (loading || !ref.current) return;
    gsap.fromTo(ref.current.querySelectorAll(".hr-metric,.hr-card"),
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: "power2.out" }
    );
    gsap.fromTo(".hr-page-header", { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
  }, [loading]);

  return (
    <div className="hr-page">
      {/* Header */}
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Recruitment Command Center</h1>
          <p className="hr-page-sub">Manage your entire hiring pipeline — from job creation to offer letters.</p>
        </div>
        <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={fetchStats} id="refresh-hr-dashboard-btn">
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Metrics */}
      <div ref={ref} className="hr-metrics">
        {METRIC_DEFS.map(m => (
          <div className="hr-metric" key={m.label}>
            <div className="hr-metric-row">
              <span className="hr-metric-label">{m.label}</span>
              <div className="hr-metric-icon" style={{ background: m.bg }}>
                <m.icon size={15} color={m.color} />
              </div>
            </div>
            <p style={{ fontSize: 24, fontWeight: 800, color: "var(--hr-ink)", margin: "8px 0 0 0" }}>
              {loading ? "..." : stats[m.key]}
            </p>
          </div>
        ))}
      </div>

      {/* Middle row */}
      <div className="hr-grid-2" style={{ marginBottom: 24, alignItems: "start" }}>
        {/* Quick Actions */}
        <div className="hr-card">
          <div className="hr-section-header">
            <span className="hr-section-title">Quick Actions</span>
          </div>
          <div className="hr-col" style={{ gap: 10 }}>
            {QUICK_ACTIONS.map(a => (
              <Link key={a.path} to={a.path} style={{ textDecoration: "none" }}>
                <div
                  style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 13px", background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)", borderRadius: 10, cursor: "pointer", transition: "background .15s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = a.bg)}
                  onMouseLeave={e => (e.currentTarget.style.background = "rgba(15,23,42,0.02)")}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: a.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <a.icon size={16} color={a.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--hr-ink)" }}>{a.label}</div>
                    <div style={{ fontSize: 11.5, color: "var(--hr-slate)", marginTop: 1 }}>{a.desc}</div>
                  </div>
                  <ArrowRight size={13} color="var(--hr-slate)" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Upcoming Interviews */}
        <div className="hr-card">
          <div className="hr-section-header">
            <span className="hr-section-title">Upcoming Interviews</span>
            <Link to="/hr/recruitments" className="hr-btn hr-btn-ghost hr-btn-sm" style={{ fontSize: 12 }}>View All →</Link>
          </div>
          <div className="hr-empty" style={{ padding: "28px 0" }}>
            <div className="hr-empty-icon"><Calendar size={22} /></div>
            <p className="hr-empty-title">No interviews scheduled</p>
            <p className="hr-empty-desc">Scheduled interviews from your active recruitment rounds will appear here.</p>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="hr-grid-2" style={{ alignItems: "start" }}>
        {/* Recent Activity */}
        <div className="hr-card">
          <div className="hr-section-header">
            <span className="hr-section-title">Recent Activity</span>
          </div>
          <div className="hr-empty" style={{ padding: "28px 0" }}>
            <div className="hr-empty-icon" style={{ background: "rgba(100,116,139,0.07)", color: "var(--hr-slate)" }}><Clock size={22} /></div>
            <p className="hr-empty-title">No activity yet</p>
            <p className="hr-empty-desc">Application events, assessment dispatches, interview completions, and offer actions will appear here.</p>
          </div>
        </div>

        {/* Notifications Preview */}
        <div className="hr-card">
          <div className="hr-section-header">
            <span className="hr-section-title">Notifications</span>
            <Link to="/hr/notifications" className="hr-btn hr-btn-ghost hr-btn-sm" style={{ fontSize: 12 }}>View All →</Link>
          </div>
          <div className="hr-empty" style={{ padding: "28px 0" }}>
            <div className="hr-empty-icon" style={{ background: "rgba(217,119,6,0.07)", color: "#d97706" }}><Bell size={22} /></div>
            <p className="hr-empty-title">No new notifications</p>
            <p className="hr-empty-desc">Assessment submissions, candidate responses, and system alerts will appear here.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
