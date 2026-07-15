import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { gsap } from "gsap";
import {
  LayoutDashboard,
  Search,
  MailOpen,
  GitBranch,
  FileText,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Video
} from "lucide-react";
import "../styles/dashboard.css";
import { useAuth } from "../hooks/useAuth";

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<any>;
  section: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard",       path: "/student/dashboard",   icon: LayoutDashboard, section: "Main" },
  { label: "Join Recruitment",path: "/student/join",        icon: Search,          section: "Main" },
  { label: "Invitations",     path: "/student/invitations", icon: MailOpen,        section: "Main" },
  { label: "Recruitments",    path: "/student/recruitments",icon: GitBranch,       section: "Main" },
  { label: "Assessments",     path: "/student/assessments", icon: FileText,        section: "Main" },
  { label: "Meetings",        path: "/student/meetings",    icon: Video,           section: "Main" },
  { label: "Results",         path: "/student/results",      icon: LayoutDashboard, section: "Main" },
  { label: "Offer Letters",   path: "/student/offer",        icon: MailOpen,        section: "Main" },
  { label: "Documents",       path: "/student/documents",   icon: FileText,        section: "Account" },
  { label: "Notifications",   path: "/student/notifications",icon: Bell,           section: "Account" },
  { label: "Profile",         path: "/student/profile",     icon: User,            section: "Account" },
  { label: "Settings",        path: "/student/settings",    icon: Settings,        section: "Account" },
];

const SECTIONS = ["Main", "Account"];

export default function StudentDashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const sidebarRef = useRef<HTMLElement>(null);
  const { logout } = useAuth();

  // GSAP entrance
  useEffect(() => {
    gsap.fromTo(
      ".sidebar-item",
      { x: -12, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: "power2.out", delay: 0.05 }
    );
  }, []);

  // Magnetic hover
  useEffect(() => {
    const items = sidebarRef.current?.querySelectorAll<HTMLElement>(".sidebar-item");
    if (!items) return;
    const cleanup: Array<() => void> = [];
    items.forEach((el) => {
      const mX = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
      const mY = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
      const move = (e: PointerEvent) => {
        const b = el.getBoundingClientRect();
        mX((e.clientX - b.left - b.width / 2) * 0.07);
        mY((e.clientY - b.top - b.height / 2) * 0.07);
      };
      const reset = () => { mX(0); mY(0); };
      el.addEventListener("pointermove", move as EventListener, { passive: true });
      el.addEventListener("pointerleave", reset);
      cleanup.push(() => {
        el.removeEventListener("pointermove", move as EventListener);
        el.removeEventListener("pointerleave", reset);
      });
    });
    return () => cleanup.forEach(f => f());
  }, [isCollapsed]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/student-login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-mesh-bg" aria-hidden="true" />

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`dashboard-sidebar ${isCollapsed ? "is-collapsed" : ""}`}
        role="navigation"
        aria-label="Student Navigation"
      >
        <div className="sidebar-container">

          {/* Brand Header */}
          <div className="sidebar-header">
            <img src="/elevate-main-logo.png" alt="Elevate" className="sidebar-logo" />
            <div style={{ overflow: "hidden" }}>
              <div className="sidebar-brand-name">Elevate</div>
              <div className="sidebar-brand-role">Student Portal</div>
            </div>
          </div>

          {/* Nav */}
          <nav className="sidebar-menu" aria-label="Primary navigation">
            {SECTIONS.map((section) => {
              const items = NAV_ITEMS.filter(i => i.section === section);
              return (
                <div key={section}>
                  <div className="sidebar-section-label">{section}</div>
                  {items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path ||
                      (item.path !== "/student/dashboard" && location.pathname.startsWith(item.path));
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`sidebar-item ${isActive ? "is-active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <span className="sidebar-item-icon"><Icon size={17} /></span>
                        <span className="sidebar-item-label">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="sidebar-footer">
            {/* Identity pill */}
            <div className="sidebar-identity">
              <div className="sidebar-identity-avatar">
                <GraduationCap size={14} color="var(--sd-blue)" />
              </div>
              <div className="sidebar-identity-text">
                <div className="sidebar-identity-name">Student Account</div>
                <div className="sidebar-identity-role">Candidate</div>
              </div>
            </div>

            <button
              className="sidebar-item"
              onClick={handleLogout}
              style={{ color: "#dc2626" }}
              title={isCollapsed ? "Sign out" : undefined}
            >
              <span className="sidebar-item-icon"><LogOut size={16} /></span>
              <span className="sidebar-item-label">Sign Out</span>
            </button>

            <button
              className="sidebar-collapse-btn"
              onClick={() => setIsCollapsed(p => !p)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className={`dashboard-viewport ${isCollapsed ? "sidebar-collapsed" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
}
