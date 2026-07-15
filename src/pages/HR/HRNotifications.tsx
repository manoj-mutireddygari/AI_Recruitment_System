import { useState, useEffect } from "react";
import { Bell, Search, CheckCheck, Trash2, X, Calendar, Zap, Mail, ShieldAlert } from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

interface HRNotif { id: string; category: "assessment" | "interview" | "offer" | "system"; title: string; message: string; time: string; read: boolean; }
type TabKey = "all" | "assessment" | "interview" | "offer" | "system";

const CAT_CFG = {
  assessment: { icon: Zap,         bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  interview:  { icon: Calendar,    bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  offer:      { icon: Mail,        bg: "rgba(5,150,105,0.08)",  color: "#059669" },
  system:     { icon: ShieldAlert, bg: "rgba(217,119,6,0.08)",  color: "#d97706" },
};

const TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" }, { key: "assessment", label: "Assessment" },
  { key: "interview", label: "Interview" }, { key: "offer", label: "Offer" }, { key: "system", label: "System" },
];

export default function HRNotifications() {
  const [notifs, setNotifs] = useState<HRNotif[]>([]);
  const [tab, setTab] = useState<TabKey>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const response = await apiClient.get("/hr/notifications");
      if (response.data?.success) {
        setNotifs(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load HR notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const filtered = notifs.filter(n =>
    (tab === "all" || n.category === tab) &&
    (search === "" || n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase()))
  );

  const unread = notifs.filter(n => !n.read).length;
  const markAll  = () => setNotifs(p => p.map(n => ({ ...n, read: true })));
  const toggle   = (id: string) => setNotifs(p => p.map(n => n.id === id ? { ...n, read: !n.read } : n));
  const remove   = (id: string) => setNotifs(p => p.filter(n => n.id !== id));

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Notifications</h1>
          <p className="hr-page-sub">Assessment alerts, interview updates, offer responses, and system messages.</p>
        </div>
        {unread > 0 && (
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ fontSize: 12, color: "var(--hr-blue)", fontWeight: 600, padding: "6px 12px", background: "rgba(37,99,235,0.08)", borderRadius: 8 }}>{unread} unread</div>
            <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={markAll} id="mark-all-hr-read-btn"><CheckCheck size={13} /> Mark All Read</button>
          </div>
        )}
      </div>

      <div className="hr-filter-bar">
        <div className="hr-tab-bar" style={{ marginBottom: 0 }}>
          {TABS.map(t => {
            const cnt = notifs.filter(n => t.key === "all" ? !n.read : n.category === t.key && !n.read).length;
            return (
              <button key={t.key} className={`hr-tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)} id={`hr-notif-tab-${t.key}`}>
                {t.label} {cnt > 0 && <span className="hr-tab-count">{cnt}</span>}
              </button>
            );
          })}
        </div>
        <div className="hr-search-wrap" style={{ maxWidth: 260, marginLeft: "auto" }}>
          <Search size={14} className="hr-search-icon" />
          <input className="hr-input" style={{ paddingLeft: 36 }} placeholder="Search notifications…" value={search} onChange={e => setSearch(e.target.value)} id="hr-notif-search" />
        </div>
        {search && <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setSearch("")}><X size={13} /></button>}
      </div>

      <div className="hr-card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 24, color: "var(--hr-slate)" }}>Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="hr-empty">
            <div className="hr-empty-icon"><Bell size={22} /></div>
            <p className="hr-empty-title">No notifications</p>
            <p className="hr-empty-desc">Assessment submissions, candidate responses, and platform alerts will appear here.</p>
          </div>
        ) : (
          filtered.map(n => {
            const cfg = CAT_CFG[n.category] || CAT_CFG.system;
            const Icon = cfg.icon;
            return (
              <div
                key={n.id}
                className="hr-notif-item"
                style={{
                  padding: "16px 20px",
                  background: n.read ? "transparent" : "rgba(37,99,235,0.015)",
                  borderLeft: n.read ? "none" : "3px solid var(--hr-blue)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  borderBottom: "1px solid var(--hr-border)"
                }}
                onClick={() => toggle(n.id)}
              >
                <div style={{ width: 34, height: 34, borderRadius: 8, background: cfg.bg, color: cfg.color, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)" }}>{n.title}</div>
                    {!n.read && (
                      <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--hr-blue)" }} />
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 2 }}>{n.message}</div>
                  <div style={{ fontSize: 11, color: "var(--hr-slate)", marginTop: 4 }}>{n.time}</div>
                </div>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    className="hr-btn hr-btn-ghost hr-btn-sm"
                    style={{ padding: 6 }}
                    onClick={e => { e.stopPropagation(); toggle(n.id); }}
                  >
                    <CheckCheck size={13} color={n.read ? "#94a3b8" : "var(--hr-blue)"} />
                  </button>
                  <button
                    className="hr-btn hr-btn-ghost hr-btn-sm"
                    style={{ padding: 6, color: "#dc2626" }}
                    onClick={e => { e.stopPropagation(); remove(n.id); }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
