import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { gsap } from "gsap";
import {
  LayoutDashboard, PlusCircle, Briefcase, Users, FileText,
  Bell, User, Settings, LogOut, ChevronLeft, ChevronRight, Building2
} from "lucide-react";
import "../styles/hr.css";

import { useAuth } from "../hooks/useAuth";

interface NavItem { label: string; path: string; icon: React.ComponentType<any>; section: string; }

const NAV: NavItem[] = [
  { label: "Dashboard",          path: "/hr/dashboard",          icon: LayoutDashboard, section: "Workspace" },
  { label: "Create Recruitment", path: "/hr/create-recruitment", icon: PlusCircle,       section: "Workspace" },
  { label: "Recruitments",       path: "/hr/recruitments",       icon: Briefcase,        section: "Workspace" },
  { label: "Candidate Database", path: "/hr/candidates",         icon: Users,            section: "Workspace" },
  { label: "Templates",          path: "/hr/templates",          icon: FileText,         section: "Workspace" },
  { label: "Notifications",      path: "/hr/notifications",      icon: Bell,             section: "Account"   },
  { label: "Profile",            path: "/hr/profile",            icon: User,             section: "Account"   },
  { label: "Settings",           path: "/hr/settings",           icon: Settings,         section: "Account"   },
];

const SECTIONS = ["Workspace", "Account"];

export default function HRDashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();
  const sidebarRef = useRef<HTMLElement>(null);
  const { logout } = useAuth();

  useEffect(() => {
    gsap.fromTo(".hr-nav-item",
      { x: -10, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.4, stagger: 0.04, ease: "power2.out", delay: 0.05 }
    );
  }, []);

  useEffect(() => {
    const items = sidebarRef.current?.querySelectorAll<HTMLElement>(".hr-nav-item");
    if (!items) return;
    const cleanup: Array<() => void> = [];
    items.forEach(el => {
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
      cleanup.push(() => { el.removeEventListener("pointermove", move as EventListener); el.removeEventListener("pointerleave", reset); });
    });
    return () => cleanup.forEach(f => f());
  }, [collapsed]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/hr-login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <div className="hr-shell">
      <div className="hr-mesh-bg" aria-hidden="true" />

      <aside ref={sidebarRef} className={`hr-sidebar ${collapsed ? "collapsed" : ""}`} role="navigation" aria-label="HR Navigation">
        <div className="hr-sidebar-inner">

          {/* Brand */}
          <div className="hr-sidebar-header">
            <img src="/elevate-main-logo.png" alt="Elevate" className="hr-sidebar-logo" />
            <div style={{ overflow: "hidden" }}>
              <div className="hr-brand-name">Elevate</div>
              <div className="hr-brand-role">HR Portal</div>
            </div>
          </div>

          {/* Nav */}
          <nav className="hr-nav" aria-label="Primary navigation">
            {SECTIONS.map(section => {
              const items = NAV.filter(i => i.section === section);
              return (
                <div key={section}>
                  <div className="hr-nav-section">{section}</div>
                  {items.map(item => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path ||
                      (item.path !== "/hr/dashboard" && location.pathname.startsWith(item.path));
                    return (
                      <Link key={item.path} to={item.path}
                        className={`hr-nav-item ${isActive ? "active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                      >
                        <span className="hr-nav-icon"><Icon size={17} /></span>
                        <span className="hr-nav-label">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="hr-sidebar-footer">
            <div className="hr-identity">
              <div className="hr-identity-avatar">
                <Building2 size={13} color="var(--hr-blue)" />
              </div>
              <div className="hr-identity-text">
                <div className="hr-identity-name">HR Account</div>
                <div className="hr-identity-role">Recruiter</div>
              </div>
            </div>
            <button className="hr-nav-item" onClick={handleLogout} style={{ color: "#dc2626" }} title={collapsed ? "Sign out" : undefined}>
              <span className="hr-nav-icon"><LogOut size={16} /></span>
              <span className="hr-nav-label">Sign Out</span>
            </button>
            <button className="hr-collapse-btn" onClick={() => setCollapsed(p => !p)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>
        </div>
      </aside>

      <main className={`hr-viewport ${collapsed ? "collapsed" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
}
