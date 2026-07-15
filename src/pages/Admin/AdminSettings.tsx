import { useState, useEffect } from "react";
import { Save, Upload, AlertTriangle, Key, Shield, Globe, Mail, Lock, Trash2, Download, RefreshCw, Clock } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type SettingsTab = "general" | "branding" | "email" | "auth" | "roles" | "security" | "backup" | "danger";

const TABS: { key: SettingsTab; label: string }[] = [
  { key: "general",  label: "General" },
  { key: "branding", label: "Branding" },
  { key: "email",    label: "Email Templates" },
  { key: "auth",     label: "Authentication" },
  { key: "roles",    label: "Role Permissions" },
  { key: "security", label: "Security Policy" },
  { key: "backup",   label: "Backup" },
  { key: "danger",   label: "Danger Zone" },
];

const PERMISSION_MATRIX = [
  { action: "Post Jobs",              student: false, hr: true,  admin: true  },
  { action: "View Applications",      student: true,  hr: true,  admin: true  },
  { action: "Run AI Screening",       student: false, hr: true,  admin: true  },
  { action: "Approve HR Accounts",    student: false, hr: false, admin: true  },
  { action: "Manage Organizations",   student: false, hr: false, admin: true  },
  { action: "Configure AI Modules",   student: false, hr: false, admin: true  },
  { action: "View Audit Logs",        student: false, hr: false, admin: true  },
  { action: "Delete Users",           student: false, hr: false, admin: true  },
  { action: "View Platform Analytics",student: false, hr: true,  admin: true  },
  { action: "Access System Health",   student: false, hr: false, admin: true  },
];

export default function AdminSettings() {
  const [tab, setTab] = useState<SettingsTab>("general");
  const [deleteConfirm, setDeleteConfirm] = useState("");

  // Live Settings State variables
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // General Tab
  const [platformName, setPlatformName] = useState("Elevate");
  const [timezone, setTimezone] = useState("UTC");
  const [language, setLanguage] = useState("English (US)");
  const [supportEmail, setSupportEmail] = useState("support@elevate.com");
  const [statusMessage, setStatusMessage] = useState("");

  // System Preferences
  const [prefDigest, setPrefDigest] = useState(true);
  const [prefHrSelfreg, setPrefHrSelfreg] = useState(true);
  const [prefEmailVerify, setPrefEmailVerify] = useState(true);
  const [prefPublicJobs, setPrefPublicJobs] = useState(true);

  // Branding Tab
  const [brandPrimary, setBrandPrimary] = useState("#2563eb");
  const [brandAccent, setBrandAccent] = useState("#7c3aed");

  // Email Templates
  const [welcomeSubject, setWelcomeSubject] = useState("Welcome to Elevate");
  const [welcomeBody, setWelcomeBody] = useState("");
  const [hrApprovedSubject, setHrApprovedSubject] = useState("Your HR Account is Approved");
  const [hrApprovedBody, setHrApprovedBody] = useState("");
  const [hrRejectedSubject, setHrRejectedSubject] = useState("HR Registration Update");
  const [hrRejectedBody, setHrRejectedBody] = useState("");
  const [assessmentSubject, setAssessmentSubject] = useState("You have a new Assessment");
  const [assessmentBody, setAssessmentBody] = useState("");
  const [offerSubject, setOfferSubject] = useState("Congratulations! Offer Letter");
  const [offerBody, setOfferBody] = useState("");

  // Authentication Configuration
  const [sessionTimeout, setSessionTimeout] = useState("8");
  const [mfaEnforced, setMfaEnforced] = useState(false);
  const [allowGoogle, setAllowGoogle] = useState(true);
  const [allowEmail, setAllowEmail] = useState(true);
  const [blockDisposable, setBlockDisposable] = useState(true);

  // Security Policy
  const [pwdMinLength, setPwdMinLength] = useState(8);
  const [maxLoginAttempts, setMaxLoginAttempts] = useState(5);
  const [pwdUppercase, setPwdUppercase] = useState(true);
  const [pwdNumbers, setPwdNumbers] = useState(true);
  const [pwdSpecial, setPwdSpecial] = useState(true);
  const [pwdBlockCommon, setPwdBlockCommon] = useState(true);
  const [lockoutDuration, setLockoutDuration] = useState("15 minutes");

  // Backup Configuration
  const [backupFrequency, setBackupFrequency] = useState("Daily at midnight UTC");
  const [backupRetention, setBackupRetention] = useState("7 days");

  const loadSettings = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/config");
      const data     = response.data.data;
      
      setPlatformName(data.platformName || "Elevate");
      setTimezone(data.timezone || "UTC");
      setLanguage(data.language || "English (US)");
      setSupportEmail(data.supportEmail || "support@elevate.com");
      setStatusMessage(data.statusMessage || "");
      
      setPrefDigest(data.prefDigest ?? true);
      setPrefHrSelfreg(data.prefHrSelfreg ?? true);
      setPrefEmailVerify(data.prefEmailVerify ?? true);
      setPrefPublicJobs(data.prefPublicJobs ?? true);

      setBrandPrimary(data.brandPrimary || "#2563eb");
      setBrandAccent(data.brandAccent || "#7c3aed");

      setWelcomeSubject(data.welcomeSubject || "Welcome to Elevate");
      setWelcomeBody(data.welcomeBody || "");
      setHrApprovedSubject(data.hrApprovedSubject || "Your HR Account is Approved");
      setHrApprovedBody(data.hrApprovedBody || "");
      setHrRejectedSubject(data.hrRejectedSubject || "HR Registration Update");
      setHrRejectedBody(data.hrRejectedBody || "");
      setAssessmentSubject(data.assessmentSubject || "You have a new Assessment");
      setAssessmentBody(data.assessmentBody || "");
      setOfferSubject(data.offerSubject || "Congratulations! Offer Letter");
      setOfferBody(data.offerBody || "");

      setSessionTimeout(data.sessionTimeout || "8");
      setMfaEnforced(data.mfaEnforced ?? false);
      setAllowGoogle(data.allowGoogle ?? true);
      setAllowEmail(data.allowEmail ?? true);
      setBlockDisposable(data.blockDisposable ?? true);

      setPwdMinLength(data.pwdMinLength ?? 8);
      setMaxLoginAttempts(data.maxLoginAttempts ?? 5);
      setPwdUppercase(data.pwdUppercase ?? true);
      setPwdNumbers(data.pwdNumbers ?? true);
      setPwdSpecial(data.pwdSpecial ?? true);
      setPwdBlockCommon(data.pwdBlockCommon ?? true);
      setLockoutDuration(data.lockoutDuration || "15 minutes");

      setBackupFrequency(data.backupFrequency || "Daily at midnight UTC");
      setBackupRetention(data.backupRetention || "7 days");
    } catch (err) {
      console.error("Failed to load settings configuration:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    setSaveStatus("");
    try {
      await apiClient.post("/admin/config", {
        platformName,
        timezone,
        language,
        supportEmail,
        statusMessage,
        prefDigest,
        prefHrSelfreg,
        prefEmailVerify,
        prefPublicJobs,
        brandPrimary,
        brandAccent,
        welcomeSubject,
        welcomeBody,
        hrApprovedSubject,
        hrApprovedBody,
        hrRejectedSubject,
        hrRejectedBody,
        assessmentSubject,
        assessmentBody,
        offerSubject,
        offerBody,
        sessionTimeout,
        mfaEnforced,
        allowGoogle,
        allowEmail,
        blockDisposable,
        pwdMinLength,
        maxLoginAttempts,
        pwdUppercase,
        pwdNumbers,
        pwdSpecial,
        pwdBlockCommon,
        lockoutDuration,
        backupFrequency,
        backupRetention
      });
      setSaveStatus("Settings saved successfully!");
      setTimeout(() => setSaveStatus(""), 4000);
    } catch (err: any) {
      console.error("Failed to save settings configurations:", err);
      setSaveStatus(err.response?.data?.error?.message || "Failed to save settings configurations.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Platform Settings</h1>
          <p className="admin-page-subtitle">Configure global platform preferences, authentication, branding, and security policies.</p>
        </div>
        {saveStatus && (
          <span style={{ fontSize: 12, color: saveStatus.includes("Failed") ? "#dc2626" : "#059669", fontWeight: 600, marginRight: 16 }}>
            {saveStatus}
          </span>
        )}
        {tab !== "danger" && tab !== "roles" && (
          <button className="admin-btn admin-btn-primary" id={`save-settings-${tab}-btn`} onClick={handleSaveSettings} disabled={saving || loading}>
            <Save size={14} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        )}
      </div>

      {/* Tab Bar — scrollable */}
      <div style={{ overflowX: "auto", marginBottom: 24 }}>
        <div className="admin-tab-bar" style={{ width: "max-content" }}>
          {TABS.map(t => (
            <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
          <div className="admin-spinner" style={{ margin: "auto", marginBottom: 12 }} />
          <p style={{ color: "var(--admin-slate)", fontSize: 13 }}>Retrieving settings parameters...</p>
        </div>
      ) : (
        <>
          {/* GENERAL */}
          {tab === "general" && (
            <div className="admin-flex-col" style={{ gap: 20, maxWidth: 680 }}>
              <div className="admin-card">
                <div className="admin-card-title">Platform Information</div>
                <div className="admin-flex-col" style={{ gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Platform Name</label>
                    <input className="admin-input" value={platformName} onChange={e => setPlatformName(e.target.value)} id="platform-name-input" />
                  </div>
                  <div className="admin-form-row admin-form-row-2">
                    <div className="admin-form-group">
                      <label className="admin-form-label">Default Timezone</label>
                      <select className="admin-select" value={timezone} onChange={e => setTimezone(e.target.value)} id="platform-timezone" style={{ width: "100%" }}>
                        <option value="UTC">UTC</option>
                        <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                        <option value="America/New_York (EST)">America/New_York (EST)</option>
                        <option value="America/Los_Angeles (PST)">America/Los_Angeles (PST)</option>
                        <option value="Europe/London (GMT)">Europe/London (GMT)</option>
                        <option value="Asia/Singapore (SGT)">Asia/Singapore (SGT)</option>
                      </select>
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-form-label">Default Language</label>
                      <select className="admin-select" value={language} onChange={e => setLanguage(e.target.value)} id="platform-language" style={{ width: "100%" }}>
                        <option value="English (US)">English (US)</option>
                        <option value="English (UK)">English (UK)</option>
                        <option value="Hindi">Hindi</option>
                      </select>
                    </div>
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Support Email</label>
                    <input className="admin-input" type="email" value={supportEmail} onChange={e => setSupportEmail(e.target.value)} placeholder="support@elevate.ai" id="support-email-input" />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Platform Status Message (shown on login)</label>
                    <textarea className="admin-textarea" value={statusMessage} onChange={e => setStatusMessage(e.target.value)} placeholder="e.g. Elevate is under scheduled maintenance..." id="status-message-input" style={{ minHeight: 60 }} />
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-title">System Preferences</div>
                <div className="admin-flex-col" style={{ gap: 14 }}>
                  {[
                    { label: "Send weekly platform digest emails",  id: "pref-digest", value: prefDigest, setter: setPrefDigest },
                    { label: "Enable HR self-registration",        id: "pref-hr-selfreg", value: prefHrSelfreg, setter: setPrefHrSelfreg },
                    { label: "Require email verification on signup",id: "pref-email-verify", value: prefEmailVerify, setter: setPrefEmailVerify },
                    { label: "Allow public job board (without login)",id: "pref-public-jobs", value: prefPublicJobs, setter: setPrefPublicJobs },
                  ].map(pref => (
                    <div key={pref.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>{pref.label}</span>
                      <label className="admin-toggle">
                        <input type="checkbox" id={pref.id} checked={pref.value} onChange={e => pref.setter(e.target.checked)} />
                        <span className="admin-toggle-track" />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* BRANDING */}
          {tab === "branding" && (
            <div className="admin-flex-col" style={{ gap: 20, maxWidth: 680 }}>
              <div className="admin-card">
                <div className="admin-card-title">Platform Branding</div>
                <div className="admin-flex-col" style={{ gap: 16 }}>
                  <div className="admin-form-row admin-form-row-2">
                    <div className="admin-form-group">
                      <label className="admin-form-label">Primary Color</label>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input type="color" value={brandPrimary} onChange={e => setBrandPrimary(e.target.value)} style={{ width: 40, height: 38, border: "1px solid var(--admin-border)", borderRadius: 8, cursor: "pointer" }} id="brand-primary-color" />
                        <input className="admin-input" value={brandPrimary} onChange={e => setBrandPrimary(e.target.value)} placeholder="#2563eb" id="brand-primary-hex" />
                      </div>
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-form-label">Accent Color</label>
                      <div style={{ display: "flex", gap: 8 }}>
                        <input type="color" value={brandAccent} onChange={e => setBrandAccent(e.target.value)} style={{ width: 40, height: 38, border: "1px solid var(--admin-border)", borderRadius: 8, cursor: "pointer" }} id="brand-accent-color" />
                        <input className="admin-input" value={brandAccent} onChange={e => setBrandAccent(e.target.value)} placeholder="#7c3aed" id="brand-accent-hex" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EMAIL TEMPLATES */}
          {tab === "email" && (
            <div className="admin-flex-col" style={{ gap: 16, maxWidth: 720 }}>
              {[
                { id: "email-welcome",    subject: welcomeSubject, setSubject: setWelcomeSubject, body: welcomeBody, setBody: setWelcomeBody, label: "Welcome Email",         desc: "Sent to new students upon account creation." },
                { id: "email-hr-approved",subject: hrApprovedSubject, setSubject: setHrApprovedSubject, body: hrApprovedBody, setBody: setHrApprovedBody, label: "HR Approval",           desc: "Sent to HR professionals after admin approval." },
                { id: "email-hr-rejected",subject: hrRejectedSubject, setSubject: setHrRejectedSubject, body: hrRejectedBody, setBody: setHrRejectedBody, label: "HR Rejection",          desc: "Sent when an HR registration is rejected." },
                { id: "email-assessment", subject: assessmentSubject, setSubject: setAssessmentSubject, body: assessmentBody, setBody: setAssessmentBody, label: "Assessment Invitation", desc: "Sent to candidates invited to take an assessment." },
                { id: "email-offer",      subject: offerSubject, setSubject: setOfferSubject, body: offerBody, setBody: setOfferBody, label: "Offer Letter",       desc: "Sent when a candidate receives an offer." },
              ].map(t => (
                <div key={t.id} className="admin-card">
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                    <div>
                      <div className="admin-card-title" style={{ marginBottom: 2 }}>{t.label}</div>
                      <div style={{ fontSize: 12, color: "var(--admin-slate)" }}>{t.desc}</div>
                    </div>
                  </div>
                  <div className="admin-form-group" style={{ marginBottom: 10 }}>
                    <label className="admin-form-label">Subject Line</label>
                    <input className="admin-input" value={t.subject} onChange={e => t.setSubject(e.target.value)} id={`${t.id}-subject`} />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Email Body (HTML)</label>
                    <textarea className="admin-textarea" value={t.body} onChange={e => t.setBody(e.target.value)} placeholder={`<h1>Hello {{name}},</h1>\n<p>...</p>`} id={`${t.id}-body`} style={{ fontFamily: "monospace", fontSize: 12, minHeight: 100 }} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* AUTH */}
          {tab === "auth" && (
            <div className="admin-flex-col" style={{ gap: 20, maxWidth: 620 }}>
              <div className="admin-card">
                <div className="admin-card-title">Session Configuration</div>
                <div className="admin-flex-col" style={{ gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Session Timeout (hours)</label>
                    <select className="admin-select" value={sessionTimeout} onChange={e => setSessionTimeout(e.target.value)} id="session-timeout" style={{ width: "100%", maxWidth: 200 }}>
                      <option value="1">1 hour</option>
                      <option value="4">4 hours</option>
                      <option value="8">8 hours</option>
                      <option value="24">24 hours</option>
                      <option value="168">7 days</option>
                    </select>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "var(--admin-ink)" }}>Enforce MFA for Admins</div>
                      <div style={{ fontSize: 12, color: "var(--admin-slate)", marginTop: 2 }}>Require two-factor authentication for all admin accounts</div>
                    </div>
                    <label className="admin-toggle">
                      <input type="checkbox" checked={mfaEnforced} onChange={e => setMfaEnforced(e.target.checked)} id="mfa-enforced-toggle" />
                      <span className="admin-toggle-track" />
                    </label>
                  </div>
                  {[
                    { label: "Allow Google OAuth login",        id: "allow-google-oauth", checked: allowGoogle, setter: setAllowGoogle },
                    { label: "Allow email/password login",      id: "allow-email-login", checked: allowEmail, setter: setAllowEmail },
                    { label: "Block disposable email domains",  id: "block-disposable-email", checked: blockDisposable, setter: setBlockDisposable },
                  ].map(a => (
                    <div key={a.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>{a.label}</span>
                      <label className="admin-toggle">
                        <input type="checkbox" id={a.id} checked={a.checked} onChange={e => a.setter(e.target.checked)} />
                        <span className="admin-toggle-track" />
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ROLES */}
          {tab === "roles" && (
            <div className="admin-card">
              <div className="admin-card-title">Permission Matrix</div>
              <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 16 }}>
                Overview of what each role can perform on the platform. Role permissions are enforced at the backend via Firestore security rules and Cloud Functions.
              </p>
              <div style={{ overflowX: "auto" }}>
                <table className="admin-permission-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", minWidth: 200 }}>Action</th>
                      <th style={{ textAlign: "center" }}>Student</th>
                      <th style={{ textAlign: "center" }}>HR</th>
                      <th style={{ textAlign: "center" }}>Admin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PERMISSION_MATRIX.map(row => (
                      <tr key={row.action}>
                        <td style={{ fontWeight: 500, fontSize: 13 }}>{row.action}</td>
                        <td style={{ textAlign: "center" }}>{row.student ? <span className="admin-permission-check">✓</span> : <span className="admin-permission-cross">—</span>}</td>
                        <td style={{ textAlign: "center" }}>{row.hr      ? <span className="admin-permission-check">✓</span> : <span className="admin-permission-cross">—</span>}</td>
                        <td style={{ textAlign: "center" }}>{row.admin   ? <span className="admin-permission-check">✓</span> : <span className="admin-permission-cross">—</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SECURITY */}
          {tab === "security" && (
            <div className="admin-flex-col" style={{ gap: 20, maxWidth: 640 }}>
              <div className="admin-card">
                <div className="admin-card-title">Password Policy</div>
                <div className="admin-flex-col" style={{ gap: 14 }}>
                  <div className="admin-form-row admin-form-row-2">
                    <div className="admin-form-group">
                      <label className="admin-form-label">Minimum Length</label>
                      <input className="admin-input" type="number" value={pwdMinLength} onChange={e => setPwdMinLength(Number(e.target.value))} min={6} max={30} id="pwd-min-length" />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-form-label">Max Login Attempts</label>
                      <input className="admin-input" type="number" value={maxLoginAttempts} onChange={e => setMaxLoginAttempts(Number(e.target.value))} min={3} max={10} id="max-login-attempts" />
                    </div>
                  </div>
                  {[
                    { label: "Require uppercase letters",   id: "pwd-uppercase", value: pwdUppercase, setter: setPwdUppercase },
                    { label: "Require numbers",             id: "pwd-numbers", value: pwdNumbers, setter: setPwdNumbers },
                    { label: "Require special characters",  id: "pwd-special", value: pwdSpecial, setter: setPwdSpecial },
                    { label: "Block common passwords",      id: "pwd-block-common", value: pwdBlockCommon, setter: setPwdBlockCommon },
                  ].map(r => (
                    <div key={r.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: 13, color: "var(--admin-ink-muted)" }}>{r.label}</span>
                      <label className="admin-toggle">
                        <input type="checkbox" id={r.id} checked={r.value} onChange={e => r.setter(e.target.checked)} />
                        <span className="admin-toggle-track" />
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-title">Account Lockout</div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Lockout Duration (minutes)</label>
                  <select className="admin-select" value={lockoutDuration} onChange={e => setLockoutDuration(e.target.value)} id="lockout-duration" style={{ width: "100%", maxWidth: 200 }}>
                    <option value="15 minutes">15 minutes</option>
                    <option value="30 minutes">30 minutes</option>
                    <option value="1 hour">1 hour</option>
                    <option value="Until admin unlocks">Until admin unlocks</option>
                  </select>
                </div>
              </div>
            </div>
          )}


          {/* BACKUP */}
          {tab === "backup" && (
            <div className="admin-flex-col" style={{ gap: 20, maxWidth: 640 }}>
              <div className="admin-card">
                <div className="admin-card-title">Automated Backup Schedule</div>
                <div className="admin-flex-col" style={{ gap: 14 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Backup Frequency</label>
                    <select className="admin-select" value={backupFrequency} onChange={e => setBackupFrequency(e.target.value)} id="backup-frequency" style={{ width: "100%", maxWidth: 240 }}>
                      <option value="Daily at midnight UTC">Daily at midnight UTC</option>
                      <option value="Every 12 hours">Every 12 hours</option>
                      <option value="Weekly (Sunday midnight)">Weekly (Sunday midnight)</option>
                      <option value="Manual only">Manual only</option>
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Retention Period</label>
                    <select className="admin-select" value={backupRetention} onChange={e => setBackupRetention(e.target.value)} id="backup-retention" style={{ width: "100%", maxWidth: 240 }}>
                      <option value="7 days">7 days</option>
                      <option value="30 days">30 days</option>
                      <option value="90 days">90 days</option>
                      <option value="1 year">1 year</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DANGER ZONE */}
          {tab === "danger" && (
            <div className="admin-flex-col" style={{ gap: 16, maxWidth: 680 }}>
              <div style={{ padding: "10px 14px", background: "rgba(220,38,38,0.05)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 10, display: "flex", gap: 10 }}>
                <AlertTriangle size={15} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
                <p style={{ fontSize: 12.5, color: "#dc2626", lineHeight: 1.6 }}>
                  All actions in this section are <strong>irreversible</strong> and will permanently affect the platform and its data. Proceed with extreme caution.
                </p>
              </div>

              {[
                { title: "Reset All AI Configurations", desc: "Reset all AI prompts, thresholds, and settings to factory defaults. AI modules will be disabled.", id: "reset-ai-config-btn", label: "Reset AI Config", danger: false },
                { title: "Clear All Audit Logs",        desc: "Permanently delete all platform audit records. This action cannot be undone and will affect compliance.", id: "clear-audit-btn",  label: "Clear Logs",    danger: true },
                { title: "Suspend All Organizations",   desc: "Immediately suspend all organization accounts. Job postings will be hidden and HR access revoked.",     id: "suspend-all-btn",  label: "Suspend All",   danger: true },
                { title: "Delete All Platform Data",    desc: "Permanently wipe all Firestore collections, user accounts, files, and logs. Used only for full resets.", id: "nuke-platform-btn",label: "Delete All Data",danger: true },
              ].map(action => (
                <div key={action.id} className="admin-danger-card">
                  <div>
                    <div className="admin-danger-info-title">{action.title}</div>
                    <div className="admin-danger-info-desc">{action.desc}</div>
                  </div>
                  <button className={`admin-btn admin-btn-sm ${action.danger ? "admin-btn-danger" : "admin-btn-secondary"}`} id={action.id} style={{ flexShrink: 0 }}>
                    {action.danger && <Trash2 size={12} />}
                    {action.label}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
