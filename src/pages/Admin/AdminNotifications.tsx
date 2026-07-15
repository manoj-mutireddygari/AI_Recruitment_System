import { useState } from "react";
import { Search, Bell, ShieldAlert, UserCheck, Zap, X, Trash2, Archive, CheckCheck, Send } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type NotifTab = "all" | "system" | "security" | "verification" | "updates";
type NotifItem = {
  id: string;
  type: NotifTab;
  title: string;
  desc: string;
  time: string;
  read: boolean;
};

const NOTIFS: NotifItem[] = [];

const TYPE_ICONS: Record<string, React.ReactNode> = {
  system:       <Bell size={16} color="#3b82f6" />,
  security:     <ShieldAlert size={16} color="#dc2626" />,
  verification: <UserCheck size={16} color="#d97706" />,
  updates:      <Zap size={16} color="#7c3aed" />,
};
const TYPE_BG: Record<string, string> = {
  system:       "rgba(59,130,246,0.1)",
  security:     "rgba(220,38,38,0.08)",
  verification: "rgba(217,119,6,0.08)",
  updates:      "rgba(124,58,237,0.08)",
};

const TABS: { key: NotifTab; label: string }[] = [
  { key: "all",          label: "All" },
  { key: "system",       label: "System" },
  { key: "security",     label: "Security" },
  { key: "verification", label: "Verification" },
  { key: "updates",      label: "Updates" },
];

export default function AdminNotifications() {
  const [tab, setTab] = useState<NotifTab>("all");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<NotifItem[]>(NOTIFS);

  const filtered = items.filter(n =>
    (tab === "all" || n.type === tab) &&
    (search === "" || n.title.toLowerCase().includes(search.toLowerCase()) || n.desc.toLowerCase().includes(search.toLowerCase()))
  );

  const unread = filtered.filter(n => !n.read).length;

  const markAllRead = () => setItems(prev => prev.map(n => ({ ...n, read: true })));
  const deleteItem = (id: string) => setItems(prev => prev.filter(n => n.id !== id));
  const markRead = (id: string) => setItems(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const [broadcasting, setBroadcasting] = useState(false);
  const [bTitle, setBTitle] = useState("");
  const [bMessage, setBMessage] = useState("");
  const [bTarget, setBTarget] = useState<"student" | "hr" | "all">("all");
  const [bStatus, setBStatus] = useState("");

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bMessage.trim()) return;

    setBroadcasting(true);
    setBStatus("");
    try {
      await apiClient.post("/admin/notifications/broadcast", {
        title: bTitle,
        message: bMessage,
        targetRole: bTarget
      });
      setBTitle("");
      setBMessage("");
      setBStatus("Announcement broadcast sent successfully!");
      setTimeout(() => setBStatus(""), 4000);
    } catch (err) {
      console.error(err);
      setBStatus("Failed to send broadcast announcement.");
    } finally {
      setBroadcasting(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Notifications & Broadcasts</h1>
          <p className="admin-page-subtitle">Post system-wide announcements and view platform notifications.</p>
        </div>
        <div className="admin-page-actions">
          {unread > 0 && (
            <button className="admin-btn admin-btn-secondary admin-btn-sm" id="mark-all-read-btn" onClick={markAllRead}>
              <CheckCheck size={13} /> Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* Broadcast Composer */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="admin-section-header">
          <span className="admin-section-title">Compose Global Broadcast Announcement</span>
        </div>
        <form onSubmit={handleBroadcast} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="admin-grid-2" style={{ gap: 14 }}>
            <div className="admin-form-group">
              <label className="admin-form-label">Announcement Title</label>
              <input
                className="admin-input"
                placeholder="e.g. System Maintenance Notice..."
                value={bTitle}
                onChange={e => setBTitle(e.target.value)}
                maxLength={100}
                required
                id="broadcast-title-input"
              />
            </div>
            <div className="admin-form-group">
              <label className="admin-form-label">Target Audience Group</label>
              <select
                className="admin-select"
                value={bTarget}
                onChange={e => setBTarget(e.target.value as any)}
                id="broadcast-target-select"
              >
                <option value="all">All Registered Users</option>
                <option value="student">Student Candidates Only</option>
                <option value="hr">HR / Recruiters Only</option>
              </select>
            </div>
          </div>
          <div className="admin-form-group">
            <label className="admin-form-label">Announcement Message Content</label>
            <textarea
              className="admin-textarea"
              placeholder="Type detail message..."
              value={bMessage}
              onChange={e => setBMessage(e.target.value)}
              maxLength={800}
              required
              style={{ minHeight: 90 }}
              id="broadcast-message-input"
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {bStatus && (
              <span style={{ fontSize: 12, color: bStatus.includes("Failed") ? "#dc2626" : "#059669", fontWeight: 600 }}>
                {bStatus}
              </span>
            )}
            <button
              type="submit"
              className="admin-btn admin-btn-success"
              disabled={broadcasting || !bTitle.trim() || !bMessage.trim()}
              style={{ gap: 6, marginLeft: "auto" }}
              id="submit-broadcast-btn"
            >
              <Send size={13} />
              {broadcasting ? "Dispatching..." : "Send Announcement Broadcast"}
            </button>
          </div>
        </form>
      </div>

      {/* Tabs */}
      <div className="admin-tab-bar">
        {TABS.map(t => {
          const count = items.filter(n => t.key === "all" ? !n.read : n.type === t.key && !n.read).length;
          return (
            <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
              {t.label}
              {count > 0 && <span className="admin-tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 340 }}>
          <Search size={14} className="admin-search-icon" />
          <input className="admin-input" placeholder="Search notifications..." value={search} onChange={e => setSearch(e.target.value)} id="notifications-search" />
        </div>
        {search && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setSearch("")}><X size={13} /> Clear</button>
        )}
      </div>

      {/* List */}
      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        {filtered.length === 0 ? (
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><Bell size={22} /></div>
            <p className="admin-empty-title">No notifications at this time</p>
            <p className="admin-empty-desc">
              System alerts, HR verification requests, security events, and platform updates will appear here when generated.
            </p>
          </div>
        ) : (
          <div>
            {filtered.map(notif => (
              <div key={notif.id} className={`admin-notif-item ${notif.read ? "" : "unread"}`} onClick={() => markRead(notif.id)}>
                <div className="admin-notif-icon" style={{ background: TYPE_BG[notif.type] || "rgba(37,99,235,0.08)" }}>
                  {TYPE_ICONS[notif.type] || <Bell size={16} />}
                </div>
                <div className="admin-notif-body">
                  <div className="admin-notif-title">{notif.title}</div>
                  <div className="admin-notif-desc">{notif.desc}</div>
                  <div className="admin-notif-actions">
                    {!notif.read && (
                      <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={e => { e.stopPropagation(); markRead(notif.id); }}>
                        <CheckCheck size={11} /> Mark Read
                      </button>
                    )}
                    <button className="admin-btn admin-btn-ghost admin-btn-sm" id={`archive-notif-${notif.id}-btn`} onClick={e => { e.stopPropagation(); }}>
                      <Archive size={11} /> Archive
                    </button>
                    <button className="admin-btn admin-btn-ghost admin-btn-sm" style={{ color: "#dc2626" }} id={`delete-notif-${notif.id}-btn`} onClick={e => { e.stopPropagation(); deleteItem(notif.id); }}>
                      <Trash2 size={11} /> Delete
                    </button>
                  </div>
                </div>
                <span className="admin-notif-time">{notif.time}</span>
                {!notif.read && <span className="admin-notif-dot" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
