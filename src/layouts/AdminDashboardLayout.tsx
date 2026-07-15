import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { gsap } from "gsap";
import { useAuth } from "../hooks/useAuth";
import {
  LayoutDashboard,
  UserCheck,
  Building2,
  Users,
  Briefcase,
  BarChart3,
  Bot,
  Bell,
  ScrollText,
  Activity,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import "../styles/admin.css";

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  badge?: number;
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard",        path: "/admin/dashboard",      icon: LayoutDashboard, section: "Platform" },
  { label: "HR Verification",  path: "/admin/hr-verification",icon: UserCheck,       section: "Platform" },
  { label: "Organizations",    path: "/admin/organizations",  icon: Building2,       section: "Platform" },
  { label: "Users",            path: "/admin/users",          icon: Users,           section: "Platform" },
  { label: "Job Monitoring",   path: "/admin/jobs",           icon: Briefcase,       section: "Platform" },
  { label: "Analytics",        path: "/admin/analytics",      icon: BarChart3,       section: "Intelligence" },
  { label: "AI Configuration", path: "/admin/ai",             icon: Bot,             section: "Intelligence" },
  { label: "Notifications",    path: "/admin/notifications",  icon: Bell,            section: "System" },
  { label: "Audit Logs",       path: "/admin/audit",          icon: ScrollText,      section: "System" },
  { label: "System Health",    path: "/admin/system-health",  icon: Activity,        section: "System" },
  { label: "Settings",         path: "/admin/settings",       icon: Settings,        section: "Account" },
  { label: "Profile",          path: "/admin/profile",        icon: User,            section: "Account" },
];

export default function AdminDashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // GSAP stagger for initial load
  useEffect(() => {
    gsap.fromTo(
      ".admin-nav-item",
      { x: -14, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.5, stagger: 0.04, ease: "power2.out", delay: 0.1 }
    );
    gsap.fromTo(
      ".admin-metric-card",
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: "power2.out", delay: 0.2 }
    );
  }, []);

  // Magnetic micro-interactions
  useEffect(() => {
    const items = sidebarRef.current?.querySelectorAll<HTMLElement>(".admin-nav-item");
    if (!items) return;
    const cleanup: Array<() => void> = [];
    items.forEach((el) => {
      const mX = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
      const mY = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        mX((e.clientX - b.left - b.width / 2) * 0.08);
        mY((e.clientY - b.top - b.height / 2) * 0.08);
      };
      const reset = () => { mX(0); mY(0); };
      el.addEventListener("pointermove", move as any, { passive: true });
      el.addEventListener("pointerleave", reset);
      cleanup.push(() => {
        el.removeEventListener("pointermove", move as any);
        el.removeEventListener("pointerleave", reset);
      });
    });
    return () => cleanup.forEach(f => f());
  }, [isCollapsed]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/admin-login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  // Group nav items by section
  const sections = ["Platform", "Intelligence", "System", "Account"];

  return (
    <div className="admin-container">
      <div className="admin-mesh-bg" aria-hidden="true" />

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`admin-sidebar ${isCollapsed ? "is-collapsed" : ""}`}
        role="navigation"
        aria-label="Admin Navigation"
      >
        <div className="admin-sidebar-inner">
          {/* Brand Header */}
          <div className="admin-sidebar-header">
            <img src="/elevate-main-logo.png" alt="Elevate" className="admin-sidebar-logo" />
            <div className="admin-sidebar-brand">
              <span className="admin-brand-name">Elevate</span>
              <span className="admin-brand-role">Admin Console</span>
            </div>
          </div>

          {/* Nav Sections */}
          <nav className="admin-nav">
            {sections.map((section) => {
              const items = NAV_ITEMS.filter(i => i.section === section);
              return (
                <div key={section}>
                  <div className="admin-nav-section-label">{section}</div>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname.startsWith(item.path);
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`admin-nav-item ${isActive ? "is-active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <span className="admin-nav-icon"><Icon size={18} /></span>
                        <span className="admin-nav-label">{item.label}</span>
                        {item.badge ? <span className="admin-nav-badge">{item.badge}</span> : null}
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="admin-sidebar-footer">
            {/* Admin identity pill */}
            {!isCollapsed && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 6px", marginBottom: 8 }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(37,99,235,0.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <ShieldCheck size={15} color="var(--admin-blue)" />
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--admin-ink)", whiteSpace: "nowrap" }}>Platform Admin</div>
                  <div style={{ fontSize: 10, color: "var(--admin-slate)", whiteSpace: "nowrap" }}>Super Administrator</div>
                </div>
              </div>
            )}
            <button
              className="admin-nav-item"
              onClick={handleLogout}
              style={{ color: "#dc2626" }}
              title={isCollapsed ? "Logout" : undefined}
            >
              <span className="admin-nav-icon"><LogOut size={18} /></span>
              <span className="admin-nav-label">Logout</span>
            </button>
            <button
              className="admin-collapse-btn"
              onClick={() => setIsCollapsed(p => !p)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Viewport */}
      <main className={`admin-viewport ${isCollapsed ? "sidebar-collapsed" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
}
