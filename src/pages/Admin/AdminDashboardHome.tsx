import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import {
  UserCheck, Building2, Users, Briefcase, Bot,
  Activity, AlertTriangle, CheckCircle, Clock, RefreshCw
} from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

interface MetricCardProps {
  label: string;
  icon: React.ComponentType<any>;
  iconBg: string;
  iconColor: string;
  value: number | string;
  linkTo?: string;
}

function MetricCard({ label, icon: Icon, iconBg, iconColor, value, linkTo }: MetricCardProps) {
  return (
    <div className="admin-metric-card admin-metric-card-anim">
      <div className="admin-metric-row">
        <span className="admin-metric-label">{label}</span>
        <div className="admin-metric-icon" style={{ background: iconBg }}>
          <Icon size={16} color={iconColor} />
        </div>
      </div>
      <p style={{ fontSize: 28, fontWeight: 800, color: "var(--admin-ink)", margin: "12px 0 0 0", letterSpacing: "-0.03em" }}>{value}</p>
    </div>
  );
}

// Configuration config list moved into component

const HEALTH_SERVICES = [
  { name: "Authentication",   status: "online" },
  { name: "Firestore",        status: "online" },
  { name: "Storage",          status: "online" },
  { name: "Email Service",    status: "offline" },
  { name: "AI Service",       status: "degraded" },
  { name: "Judge0",           status: "online" },
];

const AI_STATUS_MODULES = [
  { name: "Resume Screening",       enabled: false },
  { name: "MCQ Generation",         enabled: false },
  { name: "Coding Evaluator",       enabled: false },
  { name: "Interview AI",           enabled: false },
];

export default function AdminDashboardHome() {
  const cardsRef = useRef<HTMLDivElement>(null);
  const [stats, setStats] = useState<any>({
    totalStudents: 0,
    totalHRs: 0,
    totalCompanies: 0,
    activeJobs: 0,
    closedJobs: 0,
    pendingHRRequests: 0,
    applications: 0,
    interviews: 0,
    offersSent: 0,
    hiresCompleted: 0
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/analytics/summary");
      setStats(response.data.data);
    } catch (err) {
      console.error("Failed to load platform stats:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (!cardsRef.current || loading) return;
    gsap.fromTo(
      cardsRef.current.querySelectorAll(".admin-metric-card"),
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power2.out" }
    );
  }, [loading]);

  const cardsData: MetricCardProps[] = [
    { label: "Pending HR Approvals", icon: UserCheck,  iconBg: "rgba(217,119,6,0.1)",  iconColor: "#d97706", value: stats.pendingHRRequests, linkTo: "/admin/hr-verification" },
    { label: "Organizations",        icon: Building2,  iconBg: "rgba(37,99,235,0.1)",  iconColor: "#2563eb", value: stats.totalCompanies, linkTo: "/admin/organizations" },
    { label: "Students",             icon: Users,      iconBg: "rgba(124,58,237,0.1)", iconColor: "#7c3aed", value: stats.totalStudents, linkTo: "/admin/users" },
    { label: "Active Jobs",          icon: Briefcase,  iconBg: "rgba(5,150,105,0.1)",  iconColor: "#059669", value: stats.activeJobs, linkTo: "/admin/jobs" },
    { label: "Candidate Applications",icon: CheckCircle,iconBg: "rgba(37,99,235,0.08)", iconColor: "#3b82f6", value: stats.applications, linkTo: "/admin/jobs" },
    { label: "Live Interviews",      icon: Clock,      iconBg: "rgba(124,58,237,0.08)",iconColor: "#8b5cf6", value: stats.interviews, linkTo: "/admin/jobs" },
  ];

  return (
    <div className="admin-page">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Platform Command Center</h1>
          <p className="admin-page-subtitle">Real-time overview of the Elevate recruitment platform.</p>
        </div>
        <button className="admin-btn admin-btn-secondary" id="refresh-dashboard-btn" onClick={fetchStats} disabled={loading} style={{ gap: 6 }}>
          <RefreshCw size={14} className={loading ? "admin-spinner" : ""} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Metric Cards */}
      <div ref={cardsRef} className="admin-metrics-grid">
        {cardsData.map((card) => (
          <Link key={card.label} to={card.linkTo || "#"} style={{ textDecoration: "none" }}>
            <MetricCard {...card} />
          </Link>
        ))}
      </div>

      {/* Middle Row */}
      <div className="admin-grid-2" style={{ marginBottom: 24, alignItems: "start" }}>

        {/* Recent Activity */}
        <div className="admin-card">
          <div className="admin-section-header">
            <span className="admin-section-title">Recent Platform Activity</span>
          </div>
          <div className="admin-empty-state" style={{ padding: "32px 16px" }}>
            <div className="admin-empty-icon">
              <Activity size={22} />
            </div>
            <p className="admin-empty-title">No recent activity</p>
            <p className="admin-empty-desc">Platform events will appear here once HR registrations, job postings, and student enrollments begin.</p>
          </div>
        </div>

        {/* AI Status */}
        <div className="admin-card">
          <div className="admin-section-header">
            <span className="admin-section-title">AI Module Status</span>
            <Link to="/admin/ai" className="admin-section-action">Configure →</Link>
          </div>
          <div className="admin-flex-col" style={{ gap: 10 }}>
            {AI_STATUS_MODULES.map(m => (
              <div key={m.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "rgba(15,23,42,0.02)", borderRadius: 8, border: "1px solid var(--admin-border)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Bot size={15} color="var(--admin-slate)" />
                  <span style={{ fontSize: 13, fontWeight: 500, color: "var(--admin-ink)" }}>{m.name}</span>
                </div>
                <span className={`status-badge ${m.enabled ? "active" : "inactive"}`}>
                  {m.enabled ? "Enabled" : "Not Configured"}
                </span>
              </div>
            ))}
            <div style={{ marginTop: 4 }}>
              <Link to="/admin/ai" className="admin-btn admin-btn-secondary admin-btn-sm" style={{ display: "inline-flex" }}>
                Configure AI Modules
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* System Health Summary */}
      <div className="admin-card">
        <div className="admin-section-header">
          <span className="admin-section-title">System Health Summary</span>
          <Link to="/admin/system-health" className="admin-section-action">View Full Status →</Link>
        </div>
        <div className="admin-health-grid">
          {HEALTH_SERVICES.map(svc => (
            <div key={svc.name} className="admin-health-card">
              <div className="admin-health-card-top">
                <span className="admin-health-service">{svc.name}</span>
                <span className={`status-badge ${svc.status}`}>{svc.status.charAt(0).toUpperCase() + svc.status.slice(1)}</span>
              </div>
              <div className="admin-health-metric">
                <span className="admin-health-metric-label">Response time</span>
                <span className="admin-health-metric-value admin-skeleton" style={{ width: 60, height: 12 }}></span>
              </div>
              <div className="admin-health-metric">
                <span className="admin-health-metric-label">Uptime</span>
                <span className="admin-health-metric-value admin-skeleton" style={{ width: 48, height: 12 }}></span>
              </div>
            </div>
          ))}
        </div>

        {/* Notification banners */}
        {HEALTH_SERVICES.some(s => s.status !== "online") && (
          <div style={{ marginTop: 16, padding: "10px 14px", background: "rgba(217,119,6,0.06)", border: "1px solid rgba(217,119,6,0.2)", borderRadius: 8, display: "flex", alignItems: "center", gap: 10 }}>
            <AlertTriangle size={16} color="#d97706" />
            <span style={{ fontSize: 13, color: "#92400e" }}>
              <strong>2 services</strong> are reporting issues. Review System Health for details.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
