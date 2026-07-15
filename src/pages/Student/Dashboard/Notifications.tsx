import { useState, useEffect } from "react";
import {
  Bell, Trash2, CheckCheck, Search,
  GraduationCap, Calendar, ShieldAlert, Zap, X
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface UserNotification {
  id: string;
  category: "assessment" | "interview" | "hr" | "system";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const CATEGORY_CONFIG = {
  assessment: { icon: GraduationCap, bg: "rgba(124,58,237,0.08)", color: "#7c3aed", label: "Assessment" },
  interview:  { icon: Calendar,      bg: "rgba(37,99,235,0.08)",  color: "#2563eb", label: "Interview"  },
  hr:         { icon: ShieldAlert,   bg: "rgba(217,119,6,0.08)",  color: "#d97706", label: "HR"         },
  system:     { icon: Zap,           bg: "rgba(5,150,105,0.08)",  color: "#059669", label: "System"     },
};

const CATEGORIES = ["all", "assessment", "interview", "hr", "system"] as const;
type CatKey = typeof CATEGORIES[number];

export default function Notifications() {
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [activeCategory, setActiveCategory] = useState<CatKey>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const response = await apiClient.get("/student/notifications");
      if (response.data?.success) {
        setNotifications(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const filtered = notifications.filter(n =>
    (activeCategory === "all" || n.category === activeCategory) &&
    (search === "" || n.title.toLowerCase().includes(search.toLowerCase()) || n.message.toLowerCase().includes(search.toLowerCase()))
  );

  const unread = notifications.filter(n => !n.read).length;

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const toggleRead  = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  const remove      = (id: string) => setNotifications(prev => prev.filter(n => n.id !== id));

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Notification Center</h1>
          <p className="sd-page-subtitle">Platform alerts, assessment reminders, and interview updates.</p>
        </div>
        {unread > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ display: "inline-block", fontSize: 12, color: "var(--sd-blue)", fontWeight: 600, padding: "6px 12px", background: "rgba(37,99,235,0.08)", borderRadius: 8 }}>
              {unread} unread
            </div>
            <button className="sd-btn sd-btn-secondary sd-btn-sm" id="mark-all-read-btn" onClick={markAllRead}>
              <CheckCheck size={13} /> Mark All Read
            </button>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="sd-filter-bar">
        {/* Category Tabs */}
        <div className="sd-tab-bar" style={{ marginBottom: 0 }}>
          {CATEGORIES.map(cat => {
            const count = notifications.filter(n => cat === "all" ? !n.read : n.category === cat && !n.read).length;
            return (
              <button
                key={cat}
                className={`sd-tab ${activeCategory === cat ? "is-active" : ""}`}
                onClick={() => setActiveCategory(cat)}
                id={`notif-tab-${cat}`}
              >
                {cat === "all" ? "All" : CATEGORY_CONFIG[cat as keyof typeof CATEGORY_CONFIG]?.label ?? cat}
                {count > 0 && <span className="sd-tab-count">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Search */}
        <div className="sd-search-wrap" style={{ maxWidth: 260, marginLeft: "auto" }}>
          <Search size={14} className="sd-search-icon" />
          <input
            className="sd-input"
            placeholder="Search notifications…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="notifications-search"
          />
        </div>
        {search && (
          <button className="sd-btn sd-btn-ghost sd-btn-sm" onClick={() => setSearch("")}><X size={13} /></button>
        )}
      </div>

      {/* List */}
      <div className="db-card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 24, color: "var(--sd-slate)" }}>Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="sd-empty-state">
            <div className="sd-empty-icon"><Bell size={22} /></div>
            <p className="sd-empty-title">No notifications</p>
            <p className="sd-empty-desc">
              {search ? "No notifications match your search." : "Your notification tray is empty. Alerts will appear here when there is platform activity on your account."}
            </p>
          </div>
        ) : (
          filtered.map(n => {
            const cfg = CATEGORY_CONFIG[n.category] || CATEGORY_CONFIG.system;
            const Icon = cfg.icon;
            return (
              <div
                key={n.id}
                className="sd-notif-item"
                style={{
                  padding: "16px 20px",
                  background: n.read ? "transparent" : "rgba(37,99,235,0.015)",
                  borderLeft: n.read ? "none" : "3px solid var(--sd-blue)",
                  cursor: "pointer",
                }}
                onClick={() => toggleRead(n.id)}
              >
                {/* Icon */}
                <div className="sd-notif-icon" style={{ background: cfg.bg, color: cfg.color }}>
                  <Icon size={16} />
                </div>

                {/* Body */}
                <div className="sd-notif-body">
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="sd-notif-title">{n.title}</div>
                    {!n.read && (
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--sd-blue)", flexShrink: 0 }} />
                    )}
                  </div>
                  <div className="sd-notif-desc">{n.message}</div>
                  <div className="sd-notif-time" style={{ marginTop: 4 }}>{n.time}</div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  <button
                    className="sd-btn sd-btn-ghost sd-btn-sm"
                    title={n.read ? "Mark unread" : "Mark read"}
                    onClick={e => { e.stopPropagation(); toggleRead(n.id); }}
                    id={`toggle-read-${n.id}-btn`}
                    style={{ width: 30, height: 30, padding: 0, justifyContent: "center" }}
                  >
                    <CheckCheck size={13} color={n.read ? "#94a3b8" : "var(--sd-blue)"} />
                  </button>
                  <button
                    className="sd-btn sd-btn-ghost sd-btn-sm"
                    title="Delete"
                    onClick={e => { e.stopPropagation(); remove(n.id); }}
                    id={`delete-notif-${n.id}-btn`}
                    style={{ width: 30, height: 30, padding: 0, justifyContent: "center", color: "#dc2626" }}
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
