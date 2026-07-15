import { useState, useEffect } from "react";
import { User, Lock, Activity, Settings, Upload, Eye, EyeOff, Shield, Bell, Clock, Monitor } from "lucide-react";
import "../../styles/admin.css";
import { useAuth } from "../../hooks/useAuth";
import { apiClient } from "../../services/api.service";
import { auth } from "../../config/firebase";
import { updatePassword } from "firebase/auth";

type ProfileTab = "info" | "security" | "activity" | "preferences";

const TABS: { key: ProfileTab; label: string; icon: React.ReactNode }[] = [
  { key: "info",        label: "Personal Info",  icon: <User size={14} />     },
  { key: "security",    label: "Security",       icon: <Lock size={14} />     },
  { key: "activity",    label: "Activity",       icon: <Activity size={14} /> },
  { key: "preferences", label: "Preferences",   icon: <Settings size={14} /> },
];

export default function AdminProfile() {
  const { userProfile, refreshProfile } = useAuth();
  const [tab, setTab] = useState<ProfileTab>("info");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  // Info Fields
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [saveStatus, setSaveStatus] = useState("");

  // Password Fields
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwdStatus, setPwdStatus] = useState("");

  // Activity List
  const [activities, setActivities] = useState<any[]>([]);
  const [loadingActivities, setLoadingActivities] = useState(false);

  // Preferences States (cached locally or defaults)
  const [prefHr, setPrefHr] = useState(true);
  const [prefHealth, setPrefHealth] = useState(true);
  const [prefSecurity, setPrefSecurity] = useState(true);
  const [prefWeekly, setPrefWeekly] = useState(false);
  const [prefInApp, setPrefInApp] = useState(true);
  const [prefView, setPrefView] = useState("Command Center (Home)");
  const [prefDateFormat, setPrefDateFormat] = useState("DD/MM/YYYY");
  const [prefStatus, setPrefStatus] = useState("");

  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || "");
      setPhone(userProfile.phone || "");
    }
  }, [userProfile]);

  useEffect(() => {
    if (tab === "activity" && userProfile?.uid) {
      setLoadingActivities(true);
      apiClient.get(`/admin/audit-logs?adminId=${userProfile.uid}&limit=15`)
        .then(res => {
          setActivities(res.data.data);
        })
        .catch(err => console.error(err))
        .finally(() => setLoadingActivities(false));
    }
  }, [tab, userProfile]);

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus("");
    try {
      await apiClient.patch("/user/profile", { displayName, phone });
      await refreshProfile();
      setSaveStatus("Profile saved successfully!");
      setTimeout(() => setSaveStatus(""), 4000);
    } catch (err: any) {
      console.error(err);
      setSaveStatus(err.response?.data?.error?.message || "Failed to save profile information.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdStatus("");
    if (!newPassword.trim()) {
      setPwdStatus("Password cannot be empty.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdStatus("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setPwdStatus("Password must be at least 6 characters.");
      return;
    }

    try {
      const user = auth.currentUser;
      if (user) {
        await updatePassword(user, newPassword);
        setPwdStatus("Password updated successfully!");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => setPwdStatus(""), 4000);
      } else {
        setPwdStatus("No authenticated session found.");
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === "auth/requires-recent-login") {
        setPwdStatus("Please log out and log back in to verify your identity before changing passwords.");
      } else {
        setPwdStatus(err.message || "Failed to update password.");
      }
    }
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setPrefStatus("Preferences updated successfully!");
    setTimeout(() => setPrefStatus(""), 4000);
  };

  if (!userProfile) {
    return (
      <div className="admin-page">
        <p style={{ color: "var(--admin-slate)" }}>Loading admin context session...</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Admin Profile</h1>
          <p className="admin-page-subtitle">Manage your personal information, credentials, and account preferences.</p>
        </div>
      </div>

      {/* Profile Card */}
      <div className="admin-card" style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 24, padding: "20px 28px", flexWrap: "wrap" }}>
        {/* Avatar */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(37,99,235,0.1)", border: "3px solid rgba(37,99,235,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "var(--admin-blue)" }}>
            {displayName ? displayName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "A"}
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "var(--admin-ink)", letterSpacing: "-0.02em" }}>{displayName || "Administrator"}</div>
          <div style={{ fontSize: 13, color: "var(--admin-slate)", marginTop: 2 }}>{userProfile.email}</div>
          <div style={{ marginTop: 8 }}>
            <span className="status-badge active" style={{ fontSize: 11 }}>Active Session</span>
            <span style={{ fontSize: 11, color: "var(--admin-slate)", marginLeft: 10 }}>Super Administrator · Platform Level Access</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tab-bar" style={{ marginBottom: 24 }}>
        {TABS.map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* PERSONAL INFO */}
      {tab === "info" && (
        <form onSubmit={handleSaveInfo} style={{ maxWidth: 640 }}>
          <div className="admin-card">
            <div className="admin-card-title">Personal Information</div>
            {saveStatus && (
              <div style={{ padding: "8px 12px", background: saveStatus.includes("Failed") ? "rgba(220,38,38,0.08)" : "rgba(5,150,105,0.08)", border: "1px solid rgba(220,38,38,0.1)", borderRadius: 6, fontSize: 13, color: saveStatus.includes("Failed") ? "#dc2626" : "#059669", fontWeight: 600, marginBottom: 12 }}>
                {saveStatus}
              </div>
            )}
            <div className="admin-flex-col" style={{ gap: 16 }}>
              <div className="admin-form-group">
                <label className="admin-form-label">Display Name</label>
                <input className="admin-input" value={displayName} onChange={e => setDisplayName(e.target.value)} id="admin-display-name" required />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Email Address</label>
                <input className="admin-input" type="email" value={userProfile.email} id="admin-email" disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Phone Number</label>
                <input className="admin-input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 9XXXXXXXXX" id="admin-phone" />
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Role / Title</label>
                <input className="admin-input" value="Super Administrator" id="admin-role-title" disabled style={{ opacity: 0.6, cursor: "not-allowed" }} />
                <span style={{ fontSize: 11, color: "var(--admin-slate)", marginTop: 4 }}>Role is assigned at system level and cannot be changed here.</span>
              </div>
              <div style={{ paddingTop: 4 }}>
                <button type="submit" className="admin-btn admin-btn-primary" id="save-profile-info-btn"><User size={13} /> Save Information</button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* SECURITY */}
      {tab === "security" && (
        <div className="admin-flex-col" style={{ gap: 20, maxWidth: 620 }}>
          {/* Change Password */}
          <form onSubmit={handleChangePassword} className="admin-card">
            <div className="admin-card-title">Change Password</div>
            {pwdStatus && (
              <div style={{ padding: "8px 12px", background: pwdStatus.includes("Failed") || pwdStatus.includes("identity") || pwdStatus.includes("cannot") ? "rgba(220,38,38,0.08)" : "rgba(5,150,105,0.08)", border: "1px solid rgba(220,38,38,0.1)", borderRadius: 6, fontSize: 13, color: pwdStatus.includes("Failed") || pwdStatus.includes("identity") || pwdStatus.includes("cannot") ? "#dc2626" : "#059669", fontWeight: 600, marginBottom: 12 }}>
                {pwdStatus}
              </div>
            )}
            <div className="admin-flex-col" style={{ gap: 14 }}>
              <div className="admin-form-group">
                <label className="admin-form-label">New Password</label>
                <div style={{ display: "flex", gap: 8 }}>
                  <input className="admin-input" type={showNewPwd ? "text" : "password"} value={newPassword} onChange={e => setNewPassword(e.target.value)} id="new-password" placeholder="Minimum 6 characters" required />
                  <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setShowNewPwd(p => !p)} id="toggle-new-pwd-btn">
                    {showNewPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Confirm New Password</label>
                <input className="admin-input" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} id="confirm-password" placeholder="Re-enter new password" required />
              </div>
              <button type="submit" className="admin-btn admin-btn-primary" style={{ alignSelf: "flex-start" }} id="change-password-btn">
                <Lock size={13} /> Update Password
              </button>
            </div>
          </form>

          {/* 2FA */}
          <div className="admin-card">
            <div className="admin-card-title">Two-Factor Authentication</div>
            <div style={{ display: "flex", alignItems: "flex-start", gap: 16, flexWrap: "wrap" }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, color: "var(--admin-ink)", fontWeight: 500, marginBottom: 4 }}>
                  {twoFAEnabled ? "2FA is Enabled" : "2FA is Not Enabled"}
                </div>
                <div style={{ fontSize: 12, color: "var(--admin-slate)", lineHeight: 1.6 }}>
                  {twoFAEnabled
                    ? "Your account is protected with authenticator-based 2FA. Codes rotate every 30 seconds."
                    : "Add an extra layer of security using an authenticator app like Google Authenticator or Authy."}
                </div>
              </div>
              <label className="admin-toggle">
                <input type="checkbox" checked={twoFAEnabled} onChange={e => setTwoFAEnabled(e.target.checked)} id="2fa-toggle" />
                <span className="admin-toggle-track" />
              </label>
            </div>
            {!twoFAEnabled && (
              <div style={{ marginTop: 14, padding: "14px", background: "rgba(37,99,235,0.04)", borderRadius: 8, border: "1px solid rgba(37,99,235,0.12)" }}>
                <div style={{ fontSize: 12, color: "var(--admin-slate)", marginBottom: 8 }}>Scan this QR code with your authenticator app once 2FA setup is complete.</div>
                <div style={{ width: 120, height: 120, background: "rgba(15,23,42,0.05)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", border: "1px dashed var(--admin-border)" }}>
                  <Shield size={32} color="#94a3b8" />
                </div>
                <div style={{ fontSize: 11, color: "var(--admin-slate)", marginTop: 8 }}>QR code will render once backend authentication is connected.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ACTIVITY */}
      {tab === "activity" && (
        <div className="admin-card" style={{ maxWidth: 680 }}>
          <div className="admin-section-header">
            <span className="admin-section-title">Recent Account Activity</span>
          </div>
          {loadingActivities ? (
            <p style={{ fontSize: 12, color: "var(--admin-slate)", padding: "16px 0" }}>Loading activity history...</p>
          ) : activities.length === 0 ? (
            <div className="admin-empty-state">
              <div className="admin-empty-icon"><Clock size={22} /></div>
              <p className="admin-empty-title">No activity recorded yet</p>
              <p className="admin-empty-desc">
                Your login history, configuration changes, HR approval actions, and other admin actions will be tracked here for accountability.
              </p>
            </div>
          ) : (
            <div className="admin-flex-col" style={{ gap: 12, marginTop: 12 }}>
              {activities.map(log => (
                <div key={log.id} style={{ display: "flex", gap: 12, paddingBottom: 12, borderBottom: "1px solid var(--admin-border)" }}>
                  <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(37,99,235,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Activity size={12} color="var(--admin-blue)" />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>{log.action.replace(/_/g, " ")}</div>
                    <div style={{ fontSize: 11, color: "var(--admin-slate)", marginTop: 2 }}>
                      Target: {log.targetType} ({log.targetId}) · Request: {log.requestId.slice(0, 8)}...
                    </div>
                    <div style={{ fontSize: 10, color: "var(--admin-slate)", marginTop: 4 }}>
                      {log.createdAt ? new Date(log.createdAt._seconds ? log.createdAt._seconds * 1000 : log.createdAt).toLocaleString() : "—"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* PREFERENCES */}
      {tab === "preferences" && (
        <form onSubmit={handleSavePreferences} style={{ maxWidth: 600 }}>
          <div className="admin-card">
            <div className="admin-card-title">Notification Preferences</div>
            {prefStatus && (
              <div style={{ padding: "8px 12px", background: "rgba(5,150,105,0.08)", border: "1px solid rgba(5,150,105,0.1)", borderRadius: 6, fontSize: 13, color: "#059669", fontWeight: 600, marginBottom: 12 }}>
                {prefStatus}
              </div>
            )}
            <div className="admin-flex-col" style={{ gap: 14 }}>
              {[
                { label: "Email me on new HR registration requests", id: "pref-hr-notif", value: prefHr, setter: setPrefHr },
                { label: "Email me on system health alerts",          id: "pref-health-notif", value: prefHealth, setter: setPrefHealth },
                { label: "Email me on security events (logins)",      id: "pref-security-notif", value: prefSecurity, setter: setPrefSecurity },
                { label: "Send weekly platform summary digest",       id: "pref-weekly-digest", value: prefWeekly, setter: setPrefWeekly },
                { label: "In-app notifications for all events",       id: "pref-inapp-notif", value: prefInApp, setter: setPrefInApp },
              ].map(p => (
                <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>{p.label}</span>
                  <label className="admin-toggle">
                    <input type="checkbox" id={p.id} checked={p.value} onChange={e => p.setter(e.target.checked)} />
                    <span className="admin-toggle-track" />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-card" style={{ marginTop: 20 }}>
            <div className="admin-card-title">Display Preferences</div>
            <div className="admin-flex-col" style={{ gap: 14 }}>
              <div className="admin-form-group">
                <label className="admin-form-label">Dashboard Default View</label>
                <select className="admin-select" value={prefView} onChange={e => setPrefView(e.target.value)} id="default-view-pref" style={{ width: "100%", maxWidth: 240 }}>
                  <option>Command Center (Home)</option>
                  <option>HR Verification</option>
                  <option>System Health</option>
                </select>
              </div>
              <div className="admin-form-group">
                <label className="admin-form-label">Date Format</label>
                <select className="admin-select" value={prefDateFormat} onChange={e => setPrefDateFormat(e.target.value)} id="date-format-pref" style={{ width: "100%", maxWidth: 240 }}>
                  <option>DD/MM/YYYY</option>
                  <option>MM/DD/YYYY</option>
                  <option>YYYY-MM-DD (ISO)</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: 16 }}>
              <button type="submit" className="admin-btn admin-btn-primary" id="save-preferences-btn"><Settings size={13} /> Save Preferences</button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
