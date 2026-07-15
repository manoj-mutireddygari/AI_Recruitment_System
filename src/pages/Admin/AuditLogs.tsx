import { useState, useEffect } from "react";
import { Search, X, Download, Filter, ScrollText, ShieldCheck, UserCheck, Settings, LogIn, Trash2, RefreshCw } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type AuditActionType = "all" | "hr" | "org" | "user" | "ai" | "system" | "auth";

const ACTION_CONFIG: Record<string, { label: string; icon: React.ReactNode; bg: string; color: string }> = {
  hr_approved:     { label: "HR Approved",              icon: <UserCheck size={14} />,  bg: "rgba(5,150,105,0.1)",  color: "#059669" },
  hr_rejected:     { label: "HR Rejected",              icon: <UserCheck size={14} />,  bg: "rgba(220,38,38,0.08)", color: "#dc2626" },
  org_registered:  { label: "Organization Registered",  icon: <ShieldCheck size={14} />,bg: "rgba(37,99,235,0.1)",  color: "#2563eb" },
  org_suspended:   { label: "Organization Suspended",   icon: <ShieldCheck size={14} />,bg: "rgba(220,38,38,0.08)", color: "#dc2626" },
  user_deleted:    { label: "User Deleted",             icon: <Trash2 size={14} />,     bg: "rgba(220,38,38,0.08)", color: "#dc2626" },
  ai_config:       { label: "AI Config Updated",        icon: <Settings size={14} />,   bg: "rgba(124,58,237,0.1)", color: "#7c3aed" },
  system_login:    { label: "Admin Login",              icon: <LogIn size={14} />,      bg: "rgba(37,99,235,0.08)", color: "#3b82f6" },
};

// Seeds removed - backend will populate

const FILTER_TABS: { key: AuditActionType; label: string }[] = [
  { key: "all",    label: "All" },
  { key: "hr",     label: "HR" },
  { key: "org",    label: "Organizations" },
  { key: "user",   label: "Users" },
  { key: "ai",     label: "AI" },
  { key: "system", label: "System" },
  { key: "auth",   label: "Auth" },
];

export default function AuditLogs() {
  const [tab, setTab] = useState<AuditActionType>("all");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/audit-logs");
      const mapped = response.data.data.map((l: any) => {
        // Map backend action strings to frontend config keys
        let actKey = "ai_config";
        const actionUpper = l.action || "";
        if (actionUpper.includes("HR_STATUS_CHANGED")) {
          actKey = l.metadata?.newStatus === "active" ? "hr_approved" : "hr_rejected";
        } else if (actionUpper.includes("HR_DELETED") || actionUpper.includes("STUDENT_DELETED")) {
          actKey = "user_deleted";
        } else if (actionUpper.includes("COMPANY_CREATED")) {
          actKey = "org_registered";
        } else if (actionUpper.includes("COMPANY_STATUS_CHANGED") && l.metadata?.status === "suspended") {
          actKey = "org_suspended";
        } else if (actionUpper.includes("BROADCAST_ANNOUNCEMENT")) {
          actKey = "ai_config";
        } else if (actionUpper.includes("LOGIN")) {
          actKey = "system_login";
        }

        // Determine category matching tab keys
        let category: AuditActionType = "system";
        if (l.targetType === "user") {
          category = l.action?.includes("HR") ? "hr" : "user";
        } else if (l.targetType === "company") {
          category = "org";
        } else if (l.targetType === "notification") {
          category = "ai";
        }

        // Safe format dates
        const dateStr = l.createdAt ? new Date(l.createdAt._seconds ? l.createdAt._seconds * 1000 : l.createdAt).toLocaleString() : "—";

        // Human-friendly description
        const detailStr = l.metadata ? JSON.stringify(l.metadata) : "";
        const description = `${l.action} on ${l.targetType || "resource"} ${l.targetId || ""} ${detailStr}`.substring(0, 120);

        return {
          id: l.id,
          action: actKey,
          category,
          actor: l.adminEmail || "Admin",
          description,
          timestamp: dateStr,
          ip: l.ip || ""
        };
      });
      setLogs(mapped);
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter(l =>
    (tab === "all" || l.category === tab) &&
    (search === "" || l.description.toLowerCase().includes(search.toLowerCase()) || l.actor.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Audit Logs</h1>
          <p className="admin-page-subtitle">Complete timestamped history of all admin and platform actions.</p>
        </div>
        <div className="admin-page-actions">
          <button className="admin-btn admin-btn-secondary admin-btn-sm" id="export-audit-logs-btn">
            <Download size={13} /> Export CSV
          </button>
          <button className="admin-btn admin-btn-ghost admin-btn-sm" id="refresh-audit-logs-btn" onClick={fetchLogs}>
            <RefreshCw size={13} className={loading ? "admin-spinner" : ""} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tab-bar">
        {FILTER_TABS.map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 300 }}>
          <Search size={14} className="admin-search-icon" />
          <input className="admin-input" placeholder="Search actions or actors..." value={search} onChange={e => setSearch(e.target.value)} id="audit-search" />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, color: "var(--admin-slate)", whiteSpace: "nowrap" }}>From</label>
          <input type="date" className="admin-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} id="audit-date-from" style={{ width: 150 }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <label style={{ fontSize: 12, color: "var(--admin-slate)" }}>To</label>
          <input type="date" className="admin-input" value={dateTo} onChange={e => setDateTo(e.target.value)} id="audit-date-to" style={{ width: 150 }} />
        </div>
        {(search || dateFrom || dateTo) && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => { setSearch(""); setDateFrom(""); setDateTo(""); }}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Log List */}
      <div className="admin-card" style={{ padding: "0 24px" }}>
        {filtered.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><ScrollText size={22} /></div>
            <p className="admin-empty-title">Audit trail will appear here</p>
            <p className="admin-empty-desc">
              Once platform activity begins — HR approvals, organization registrations, user management actions, AI configuration changes, and admin logins — every event will be logged here with actor, timestamp, and IP address.
            </p>
          </div>
        ) : (
          <div style={{ paddingTop: 8 }}>
            {filtered.map((log, i) => {
              const config = ACTION_CONFIG[log.action] || { label: log.action, icon: <ScrollText size={14} />, bg: "rgba(37,99,235,0.08)", color: "#2563eb" };
              return (
                <div key={log.id} className="admin-audit-item">
                  <div className="admin-audit-icon" style={{ background: config.bg, color: config.color }}>
                    {config.icon}
                  </div>
                  <div className="admin-audit-body">
                    <div className="admin-audit-action">{config.label}</div>
                    <div className="admin-audit-meta">
                      <strong>{log.actor}</strong> · {log.description} · {log.timestamp}
                      {log.ip && <> · <span className="admin-audit-ip">{log.ip}</span></>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
