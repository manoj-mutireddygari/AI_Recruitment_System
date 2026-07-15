import React from "react";
import { useAuth } from "../../hooks/useAuth";
import { Clock, ShieldAlert, LogOut, ExternalLink, RefreshCw } from "lucide-react";
import "../../styles/auth.css";

export const HRPendingScreen: React.FC = () => {
  const { logout, userProfile, refreshProfile } = useAuth();
  const [checking, setChecking] = React.useState(false);

  const handleRefresh = async () => {
    setChecking(true);
    try {
      await refreshProfile();
    } finally {
      setTimeout(() => setChecking(false), 800);
    }
  };

  return (
    <div className="auth-shell">
      {/* Background decoration matching landing page */}
      <div className="auth-mesh-bg" aria-hidden="true" />
      <div className="auth-ambient-glow" aria-hidden="true" />

      <div className="auth-container" style={{ maxWidth: 460, margin: "auto" }}>
        <div className="auth-card" style={{ padding: "40px 32px", textAlign: "center" }}>
          {/* Main Icon container */}
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: "50%",
              background: "rgba(217, 119, 6, 0.08)",
              border: "1px solid rgba(217, 119, 6, 0.15)",
              display: "flex", alignItems: "center", justifyContent: "center"
            }}>
              <Clock className="auth-spinner" size={28} color="#d97706" style={{ animation: "spin 8s linear infinite" }} />
            </div>
          </div>

          <h2 style={{ fontSize: 20, fontWeight: 800, color: "var(--color-slate-900)", marginBottom: 12, letterSpacing: "-0.02em" }}>
            Awaiting Admin Approval
          </h2>
          
          <p style={{ fontSize: 13.5, color: "var(--color-slate-600)", lineHeight: 1.6, marginBottom: 20 }}>
            Hi <strong>{userProfile?.displayName || "Recruiter"}</strong>, thank you for registering with Elevate.
            Your HR registration for <strong>{userProfile?.company || "your organization"}</strong> is currently under review by our security compliance team.
          </p>

          {/* Pending warning banner */}
          <div style={{
            display: "flex", alignItems: "start", gap: 10,
            padding: "14px 16px", borderRadius: 10,
            background: "rgba(15, 23, 42, 0.02)",
            border: "1px solid rgba(15, 23, 42, 0.05)",
            textAlign: "left", marginBottom: 24
          }}>
            <ShieldAlert size={16} color="var(--color-slate-600)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div style={{ fontSize: 12.5, color: "var(--color-slate-600)", lineHeight: 1.5 }}>
              Dashboard access is restricted until compliance verification completes. We'll send an confirmation email once your account status is updated to active.
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button
              className="auth-submit-btn"
              onClick={handleRefresh}
              disabled={checking}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
            >
              <RefreshCw size={13} className={checking ? "auth-spinner" : ""} style={{ animation: checking ? "spin 1s linear infinite" : "none" }} />
              {checking ? "Verifying Status…" : "Check Status"}
            </button>

            <button
              onClick={() => logout()}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                padding: "10px 16px", borderRadius: 8,
                border: "1px solid var(--color-slate-200)",
                background: "#ffffff", color: "var(--color-slate-700)",
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                transition: "all 0.18s"
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "#fafafa"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "#ffffff"; }}
            >
              <LogOut size={13} />
              Sign Out
            </button>
          </div>

          <div style={{ borderTop: "1px solid rgba(15,23,42,0.06)", marginTop: 28, paddingTop: 20 }}>
            <a
              href="mailto:support@elevate.com"
              style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--color-blue-600)", textDecoration: "none", fontWeight: 600 }}
            >
              Contact Elevate Support <ExternalLink size={11} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRPendingScreen;
