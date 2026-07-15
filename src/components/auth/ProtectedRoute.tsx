import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import HRPendingScreen from "./HRPendingScreen";

interface ProtectedRouteProps {
  allowedRoles: ("student" | "hr" | "admin")[];
  requireStatus?: "active" | "pending" | "suspended";
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowedRoles,
  requireStatus = "active",
}) => {
  const { currentUser, userProfile, loading, logout } = useAuth();
  const location = useLocation();

  // ── 1. Loading State ───────────────────────────────────────────
  if (loading) {
    return (
      <div className="auth-loading-screen">
        <div className="auth-loading-spinner" />
        <p>Initializing Secure Session...</p>
      </div>
    );
  }

  // ── 2. Authenticated Check ──────────────────────────────────────
  if (!currentUser) {
    // Redirect to correct login portal based on current route path
    if (location.pathname.startsWith("/admin")) {
      return <Navigate to="/admin-login" state={{ from: location }} replace />;
    }
    if (location.pathname.startsWith("/hr")) {
      return <Navigate to="/hr-login" state={{ from: location }} replace />;
    }
    return <Navigate to="/student-login" state={{ from: location }} replace />;
  }

  // ── 3. Firestore Profile Check ─────────────────────────────────
  if (!userProfile || !userProfile.role) {
    // Firebase auth user exists but no Firestore profile document yet
    // Clear session to prevent deadlocks and return to home
    logout();
    return <Navigate to="/" replace />;
  }

  // ── 4. Role Authorization Check ────────────────────────────────
  if (!allowedRoles.includes(userProfile.role)) {
    // Unauthorized access attempts are redirected to respective authorized homes
    switch (userProfile.role) {
      case "student":
        return <Navigate to="/student/dashboard" replace />;
      case "hr":
        return <Navigate to="/hr/dashboard" replace />;
      case "admin":
        return <Navigate to="/admin/dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  // ── 5. Account Status Check ────────────────────────────────────
  if (userProfile.role === "hr" && userProfile.status === "pending") {
    // If pending HR is accessing HR routes, display approval waiting screen
    return <HRPendingScreen />;
  }

  if (userProfile.status === "rejected") {
    return (
      <div className="auth-shell">
        <div className="auth-mesh-bg" aria-hidden="true" />
        <div className="auth-container" style={{ maxWidth: 440, margin: "auto" }}>
          <div className="auth-card" style={{ padding: 40, textAlign: "center" }}>
            <h2 style={{ fontSize: 20, color: "#dc2626", fontWeight: 800, marginBottom: 12 }}>Registration Rejected</h2>
            <p style={{ fontSize: 13.5, color: "var(--color-slate-600)", lineHeight: 1.6, marginBottom: 24 }}>
              Your registration request has been rejected by administrators. Please contact support@elevate.com.
            </p>
            <button className="auth-submit-btn" style={{ background: "#dc2626" }} onClick={() => logout()}>Sign Out</button>
          </div>
        </div>
      </div>
    );
  }

  if (userProfile.status === "suspended") {
    return (
      <div className="auth-shell">
        <div className="auth-mesh-bg" aria-hidden="true" />
        <div className="auth-container" style={{ maxWidth: 440, margin: "auto" }}>
          <div className="auth-card" style={{ padding: 40, textAlign: "center" }}>
            <h2 style={{ fontSize: 20, color: "#dc2626", fontWeight: 800, marginBottom: 12 }}>Account Suspended</h2>
            <p style={{ fontSize: 13.5, color: "var(--color-slate-600)", lineHeight: 1.6, marginBottom: 24 }}>
              Your account has been suspended. Please contact platform administrators or email support@elevate.com.
            </p>
            <button className="auth-submit-btn" style={{ background: "#dc2626" }} onClick={() => logout()}>Sign Out</button>
          </div>
        </div>
      </div>
    );
  }

  // If status is specific and doesn't match requirement
  if (requireStatus && userProfile.status !== requireStatus) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
