import { useState, useEffect } from "react";
import {
  Building2, Mail, Briefcase, CheckCircle, Bell, Shield, AlertTriangle,
  ChevronRight, Save, X, Trash2, Eye, EyeOff, Lock
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";
import { useAuth } from "../../hooks/useAuth";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { auth } from "../../config/firebase";

type HRSettingTab = "organization" | "email" | "recruitment" | "assessment" | "interview" | "notifications" | "security";

const SETTING_TABS: { key: HRSettingTab; label: string; icon: React.ComponentType<any> }[] = [
  { key: "organization",  label: "Organization",          icon: Building2    },
  { key: "email",         label: "Email SMTP Config",     icon: Mail         },
  { key: "recruitment",   label: "Recruitment Defaults",  icon: Briefcase    },
  { key: "assessment",    label: "Assessment Defaults",   icon: CheckCircle  },
  { key: "interview",     label: "Interview Defaults",    icon: Bell         },
  { key: "notifications", label: "Notifications Settings", icon: Bell         },
  { key: "security",      label: "Security Settings",     icon: Shield       },
];

const Toggle = ({ label, desc, checked, onChange }: { label: string; desc?: string; checked: boolean; onChange: (v: boolean) => void }) => {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid var(--hr-border)", gap: 16 }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--hr-ink)" }}>{label}</div>
        {desc && <div style={{ fontSize: 11.5, color: "var(--hr-slate)", marginTop: 2 }}>{desc}</div>}
      </div>
      <label className="hr-toggle">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} aria-label={label} />
        <div className="hr-toggle-track" />
      </label>
    </div>
  );
};

export default function HRSettings() {
  const { userProfile, refreshProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<HRSettingTab>("organization");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [showPwd, setShowPwd] = useState({ curr: false, next: false, confirm: false });
  const [pwds, setPwds] = useState({ curr: "", next: "", confirm: "" });
  const [saving, setSaving] = useState(false);

  // Form states - Org
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [designation, setDesignation] = useState("");
  const [department, setDepartment] = useState("");

  // Form states - SMTP
  const [smtpFrom, setSmtpFrom] = useState("");
  const [smtpName, setSmtpName] = useState("");
  const [smtpReplyTo, setSmtpReplyTo] = useState("");
  const [smtpHost, setSmtpHost] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");

  // Form states - Recruitment Defaults
  const [recAutoAssign, setRecAutoAssign] = useState(true);
  const [recPublicApp, setRecPublicApp] = useState(false);
  const [recAutoAdvance, setRecAutoAdvance] = useState(false);
  const [recRequireCover, setRecRequireCover] = useState(false);

  // Form states - Assessment Defaults
  const [assessMcqDuration, setAssessMcqDuration] = useState("30");
  const [assessMcqPassPct, setAssessMcqPassPct] = useState("60");
  const [assessCodingDuration, setAssessCodingDuration] = useState("90");
  const [assessCodingPassPct, setAssessCodingPassPct] = useState("60");
  const [assessAllowTabSwitch, setAssessAllowTabSwitch] = useState(false);
  const [assessEnableCamera, setAssessEnableCamera] = useState(false);
  const [assessRandomizeOrder, setAssessRandomizeOrder] = useState(true);

  // Form states - Interview Defaults
  const [intDuration, setIntDuration] = useState("45");
  const [intPlatform, setIntPlatform] = useState("Google Meet");
  const [intAutoSend, setIntAutoSend] = useState(true);
  const [intEnableAI, setIntEnableAI] = useState(false);
  const [intRequireEval, setIntRequireEval] = useState(true);

  // Form states - Notifications
  const [notifAppReceived, setNotifAppReceived] = useState(true);
  const [notifAssessSubmitted, setNotifAssessSubmitted] = useState(true);
  const [notifIntCompleted, setNotifIntCompleted] = useState(true);
  const [notifOfferResponded, setNotifOfferResponded] = useState(true);
  const [notifSystemAlerts, setNotifSystemAlerts] = useState(true);
  const [notifWeeklySummary, setNotifWeeklySummary] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setCompanyName(userProfile.company || "");
      setCompanyWebsite((userProfile as any).website || "");
      setDesignation((userProfile as any).designation || "");
      setDepartment((userProfile as any).department || "");

      const smtp = (userProfile as any).smtpSettings || {};
      setSmtpFrom(smtp.fromEmail || "");
      setSmtpName(smtp.fromName || "");
      setSmtpReplyTo(smtp.replyTo || "");
      setSmtpHost(smtp.host || "");
      setSmtpPort(smtp.port || "587");

      const rec = (userProfile as any).recruitmentDefaults || {};
      setRecAutoAssign(rec.autoAssignCodes ?? true);
      setRecPublicApp(rec.enablePublicApp ?? false);
      setRecAutoAdvance(rec.autoAdvance ?? false);
      setRecRequireCover(rec.requireCoverLetter ?? false);

      const assess = (userProfile as any).assessmentDefaults || {};
      setAssessMcqDuration(String(assess.mcqDuration ?? "30"));
      setAssessMcqPassPct(String(assess.mcqPassPct ?? "60"));
      setAssessCodingDuration(String(assess.codingDuration ?? "90"));
      setAssessCodingPassPct(String(assess.codingPassPct ?? "60"));
      setAssessAllowTabSwitch(assess.allowTabSwitch ?? false);
      setAssessEnableCamera(assess.enableCamera ?? false);
      setAssessRandomizeOrder(assess.randomizeOrder ?? true);

      const interview = (userProfile as any).interviewDefaults || {};
      setIntDuration(String(interview.duration ?? "45"));
      setIntPlatform(interview.platform || "Google Meet");
      setIntAutoSend(interview.autoSendInvites ?? true);
      setIntEnableAI(interview.enableAIQuestions ?? false);
      setIntRequireEval(interview.requireEvaluation ?? true);

      const notifs = (userProfile as any).notificationPreferences || {};
      setNotifAppReceived(notifs.appReceived ?? true);
      setNotifAssessSubmitted(notifs.assessSubmitted ?? true);
      setNotifIntCompleted(notifs.intCompleted ?? true);
      setNotifOfferResponded(notifs.offerResponded ?? true);
      setNotifSystemAlerts(notifs.systemAlerts ?? true);
      setNotifWeeklySummary(notifs.weeklySummary ?? false);
    }
  }, [userProfile]);

  const saveSettings = async (payload: any, successMsg: string) => {
    setSaving(true);
    try {
      await apiClient.patch("/user/profile", payload);
      await refreshProfile();
      alert(successMsg);
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!pwds.curr || !pwds.next || !pwds.confirm) {
      alert("Please fill in all password fields");
      return;
    }
    if (pwds.next !== pwds.confirm) {
      alert("New password and confirm password do not match");
      return;
    }

    setSaving(true);
    try {
      const user = auth.currentUser;
      if (user && user.email) {
        const credential = EmailAuthProvider.credential(user.email, pwds.curr);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, pwds.next);
        alert("Password updated successfully!");
        setPwds({ curr: "", next: "", confirm: "" });
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to update password");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteText.toLowerCase() === "delete") {
      try {
        alert("Account deletion request submitted!");
        setShowDeleteModal(false);
        await logout();
      } catch (err) {
        console.error(err);
      }
    } else {
      alert("Please type 'delete' to confirm.");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "organization": return (
        <div className="hr-card">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(37,99,235,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Building2 size={16} color="var(--hr-blue)" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)" }}>Organization Details</div>
              <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>Update your company and department information</div>
            </div>
          </div>
          <div className="hr-col" style={{ gap: 14 }}>
            <div className="hr-form-group">
              <label className="hr-form-label">Organization Name</label>
              <input className="hr-input" placeholder="Your Company Ltd." value={companyName} onChange={e => setCompanyName(e.target.value)} id="org-name-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Organization Website</label>
              <input className="hr-input" placeholder="yourcompany.com" value={companyWebsite} onChange={e => setCompanyWebsite(e.target.value)} id="org-website-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Designation / Title</label>
              <input className="hr-input" placeholder="e.g. Senior Recruiter" value={designation} onChange={e => setDesignation(e.target.value)} id="org-designation-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Department</label>
              <input className="hr-input" placeholder="e.g. Human Resources" value={department} onChange={e => setDepartment(e.target.value)} id="org-department-input" />
            </div>
            <div style={{ marginTop: 8 }}>
              <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ company: companyName, website: companyWebsite, designation, department }, "Organization details saved successfully!")} disabled={saving} id="save-org-btn">
                <Save size={13} /> {saving ? "Saving…" : "Save Organization Settings"}
              </button>
            </div>
          </div>
        </div>
      );

      case "email": return (
        <div className="hr-card">
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(217,119,6,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Mail size={16} color="#d97706" />
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)" }}>Email Configuration</div>
              <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>SMTP and invitation email defaults</div>
            </div>
          </div>
          <div className="hr-col" style={{ gap: 14 }}>
            <div className="hr-form-group">
              <label className="hr-form-label">From Email Address</label>
              <input className="hr-input" placeholder="recruitment@company.com" value={smtpFrom} onChange={e => setSmtpFrom(e.target.value)} id="smtp-from-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">From Display Name</label>
              <input className="hr-input" placeholder="Company Talent Team" value={smtpName} onChange={e => setSmtpName(e.target.value)} id="smtp-name-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Reply-To Address</label>
              <input className="hr-input" placeholder="hr@company.com" value={smtpReplyTo} onChange={e => setSmtpReplyTo(e.target.value)} id="smtp-reply-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">SMTP Host</label>
              <input className="hr-input" placeholder="smtp.sendgrid.net" value={smtpHost} onChange={e => setSmtpHost(e.target.value)} id="smtp-host-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">SMTP Port</label>
              <input className="hr-input" placeholder="587" value={smtpPort} onChange={e => setSmtpPort(e.target.value)} id="smtp-port-input" />
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ smtpSettings: { fromEmail: smtpFrom, fromName: smtpName, replyTo: smtpReplyTo, host: smtpHost, port: smtpPort } }, "SMTP Configuration saved successfully!")} disabled={saving} id="save-email-btn">
                <Save size={13} /> {saving ? "Saving…" : "Save Email Settings"}
              </button>
            </div>
          </div>
        </div>
      );

      case "recruitment": return (
        <div className="hr-card">
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 18 }}>Recruitment Defaults</div>
          <Toggle label="Auto-assign recruitment codes"  desc="Automatically generate access codes for all new recruitments"        checked={recAutoAssign} onChange={setRecAutoAssign}  />
          <Toggle label="Enable public applications"     desc="Allow public job listing by default"                                  checked={recPublicApp} onChange={setRecPublicApp} />
          <Toggle label="Auto-advance on pass"           desc="Automatically move candidates who meet the pass threshold to next round" checked={recAutoAdvance} onChange={setRecAutoAdvance} />
          <Toggle label="Require cover letter"           desc="Candidates must submit a cover letter with their application"         checked={recRequireCover} onChange={setRecRequireCover} />
          <div style={{ marginTop: 16 }}>
            <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ recruitmentDefaults: { autoAssignCodes: recAutoAssign, enablePublicApp: recPublicApp, autoAdvance: recAutoAdvance, requireCoverLetter: recRequireCover } }, "Recruitment defaults saved successfully!")} disabled={saving} id="save-recruit-defaults-btn">
              <Save size={13} /> {saving ? "Saving…" : "Save Defaults"}
            </button>
          </div>
        </div>
      );

      case "assessment": return (
        <div className="hr-card">
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 18 }}>Assessment Defaults</div>
          <div className="hr-col" style={{ gap: 14, marginBottom: 20 }}>
            <div className="hr-form-group">
              <label className="hr-form-label">Default MCQ Duration (minutes)</label>
              <input className="hr-input" type="number" value={assessMcqDuration} onChange={e => setAssessMcqDuration(e.target.value)} id="def-mcq-dur-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Default MCQ Pass Percentage (%)</label>
              <input className="hr-input" type="number" value={assessMcqPassPct} onChange={e => setAssessMcqPassPct(e.target.value)} id="def-mcq-pass-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Default Coding Duration (minutes)</label>
              <input className="hr-input" type="number" value={assessCodingDuration} onChange={e => setAssessCodingDuration(e.target.value)} id="def-code-dur-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Default Coding Pass Percentage (%)</label>
              <input className="hr-input" type="number" value={assessCodingPassPct} onChange={e => setAssessCodingPassPct(e.target.value)} id="def-code-pass-input" />
            </div>
          </div>
          <Toggle label="Allow tab switching"             desc="Allow candidates to switch browser tabs during assessment"     checked={assessAllowTabSwitch} onChange={setAssessAllowTabSwitch} />
          <Toggle label="Enable camera proctoring"        desc="Require camera access during assessments (WebRTC, backend)"   checked={assessEnableCamera} onChange={setAssessEnableCamera} />
          <Toggle label="Randomize question order"        desc="Shuffle question order for each candidate"                    checked={assessRandomizeOrder} onChange={setAssessRandomizeOrder} />
          <div style={{ marginTop: 16 }}>
            <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ assessmentDefaults: { mcqDuration: Number(assessMcqDuration), mcqPassPct: Number(assessMcqPassPct), codingDuration: Number(assessCodingDuration), codingPassPct: Number(assessCodingPassPct), allowTabSwitch: assessAllowTabSwitch, enableCamera: assessEnableCamera, randomizeOrder: assessRandomizeOrder } }, "Assessment defaults saved successfully!")} disabled={saving} id="save-assess-defaults-btn">
              <Save size={13} /> {saving ? "Saving…" : "Save Assessment Defaults"}
            </button>
          </div>
        </div>
      );

      case "interview": return (
        <div className="hr-card">
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 18 }}>Interview Defaults</div>
          <div className="hr-col" style={{ gap: 14, marginBottom: 20 }}>
            <div className="hr-form-group">
              <label className="hr-form-label">Default Interview Duration (minutes)</label>
              <input className="hr-input" type="number" value={intDuration} onChange={e => setIntDuration(e.target.value)} id="def-int-dur-input" />
            </div>
            <div className="hr-form-group">
              <label className="hr-form-label">Default Meeting Platform</label>
              <select className="hr-select" style={{ width: "100%" }} value={intPlatform} onChange={e => setIntPlatform(e.target.value)} id="def-int-platform-select">
                <option value="Google Meet">Google Meet</option>
                <option value="Zoom">Zoom</option>
                <option value="Microsoft Teams">Microsoft Teams</option>
                <option value="Custom Link">Custom Link</option>
              </select>
            </div>
          </div>
          <Toggle label="Auto-send interview invites"     desc="Automatically dispatch calendar invites when interviews are scheduled"   checked={intAutoSend} onChange={setIntAutoSend}  />
          <Toggle label="Enable AI question generation"   desc="Generate interview questions based on JD and resume (OpenAI, backend)"   checked={intEnableAI} onChange={setIntEnableAI} />
          <Toggle label="Require evaluation form"         desc="Interviewers must complete evaluation before closing the interview"       checked={intRequireEval} onChange={setIntRequireEval}  />
          <div style={{ marginTop: 16 }}>
            <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ interviewDefaults: { duration: Number(intDuration), platform: intPlatform, autoSendInvites: intAutoSend, enableAIQuestions: intEnableAI, requireEvaluation: intRequireEval } }, "Interview defaults saved successfully!")} disabled={saving} id="save-int-defaults-btn">
              <Save size={13} /> {saving ? "Saving…" : "Save Interview Defaults"}
            </button>
          </div>
        </div>
      );

      case "notifications": return (
        <div className="hr-card">
          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 18 }}>Notification Preferences</div>
          <Toggle label="New Application Received"     desc="Alert when a candidate submits an application"           checked={notifAppReceived} onChange={setNotifAppReceived}  />
          <Toggle label="Assessment Submitted"         desc="Notify when a candidate completes an assessment"         checked={notifAssessSubmitted} onChange={setNotifAssessSubmitted}  />
          <Toggle label="Interview Completed"          desc="Alert after an interview evaluation is submitted"        checked={notifIntCompleted} onChange={setNotifIntCompleted}  />
          <Toggle label="Offer Accepted/Rejected"      desc="Notify when a candidate responds to an offer letter"     checked={notifOfferResponded} onChange={setNotifOfferResponded}  />
          <Toggle label="Platform System Alerts"       desc="Maintenance windows and platform announcements"          checked={notifSystemAlerts} onChange={setNotifSystemAlerts}  />
          <Toggle label="Weekly Recruitment Summary"   desc="Weekly digest email of all active recruitment activity"  checked={notifWeeklySummary} onChange={setNotifWeeklySummary} />
          <div style={{ marginTop: 16 }}>
            <button className="hr-btn hr-btn-primary" onClick={() => saveSettings({ notificationPreferences: { appReceived: notifAppReceived, assessSubmitted: notifAssessSubmitted, intCompleted: notifIntCompleted, offerResponded: notifOfferResponded, systemAlerts: notifSystemAlerts, weeklySummary: notifWeeklySummary } }, "Notification preferences saved successfully!")} disabled={saving} id="save-notif-hr-btn">
              <Save size={13} /> {saving ? "Saving…" : "Save Notification Settings"}
            </button>
          </div>
        </div>
      );

      case "security": return (
        <div className="hr-col">
          <div className="hr-card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
              <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(37,99,235,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Shield size={16} color="var(--hr-blue)" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "var(--hr-ink)" }}>Security & Credentials</div>
                <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>Update password and two-factor authentication</div>
              </div>
            </div>
            <div className="hr-col" style={{ gap: 14 }}>
              {([
                { key: "curr" as const,    label: "Current Password"  },
                { key: "next" as const,    label: "New Password"      },
                { key: "confirm" as const, label: "Confirm Password"  },
              ]).map(f => (
                <div className="hr-form-group" key={f.key}>
                  <label className="hr-form-label">{f.label}</label>
                  <div style={{ position: "relative" }}>
                    <input className="hr-input" type={showPwd[f.key] ? "text" : "password"} value={pwds[f.key]}
                      onChange={e => setPwds(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder="••••••••" style={{ paddingRight: 38 }} id={`hr-pwd-${f.key}-input`} />
                    <button type="button"
                      onClick={() => setShowPwd(p => ({ ...p, [f.key]: !p[f.key] }))}
                      style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--hr-slate)", display: "flex" }}>
                      {showPwd[f.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderTop: "1px solid var(--hr-border)" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--hr-ink)" }}>Two-Factor Authentication</div>
                  <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>Add extra protection to your HR account</div>
                </div>
                <label className="hr-toggle">
                  <input type="checkbox" aria-label="Enable 2FA" />
                  <div className="hr-toggle-track" />
                </label>
              </div>
              <button className="hr-btn hr-btn-primary" onClick={handleUpdatePassword} disabled={saving} id="save-security-hr-btn">
                <Save size={13} /> {saving ? "Saving…" : "Update Password"}
              </button>
            </div>
          </div>
        </div>
      );

      default: return null;
    }
  };

  return (
    <div className="hr-page">
      {/* Header */}
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Account Settings</h1>
          <p className="hr-page-sub">Configure organization, email, recruitment and security preferences.</p>
        </div>
      </div>

      <div className="hr-grid-2" style={{ alignItems: "start" }}>
        {/* Left nav */}
        <div className="hr-col">
          <div className="hr-card" style={{ padding: 8 }}>
            <div className="hr-card-title" style={{ padding: "8px 10px 10px" }}>Settings</div>
            {SETTING_TABS.map(t => {
              const Icon = t.icon;
              return (
                <button key={t.key}
                  onClick={() => setActiveTab(t.key)}
                  className="hr-nav-item"
                  style={{ width: "100%", borderRadius: 8, marginBottom: 2, fontSize: 13, color: activeTab === t.key ? "var(--hr-blue)" : "var(--hr-muted)", background: activeTab === t.key ? "rgba(37,99,235,0.08)" : "transparent" }}
                  id={`settings-tab-${t.key}-btn`}
                >
                  <span className="hr-nav-icon"><Icon size={15} /></span>
                  <span>{t.label}</span>
                  <ChevronRight size={12} style={{ marginLeft: "auto", opacity: 0.4 }} />
                </button>
              );
            })}
          </div>

          {/* Danger Zone */}
          <div className="hr-card" style={{ border: "1px solid rgba(220,38,38,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(220,38,38,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <AlertTriangle size={13} color="#dc2626" />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#dc2626" }}>Danger Zone</span>
            </div>
            <p style={{ fontSize: 12, color: "var(--hr-muted)", lineHeight: 1.6, marginBottom: 14 }}>
              Delete your HR account. This will remove all recruitments, candidate data, templates, and access immediately.
            </p>
            <button className="hr-btn hr-btn-danger" style={{ width: "100%" }} onClick={() => setShowDeleteModal(true)} id="delete-hr-account-btn">
              <Trash2 size={13} /> Delete HR Account
            </button>
          </div>
        </div>

        {/* Right: content */}
        <div>{renderContent()}</div>
      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="hr-modal-overlay">
          <div className="hr-modal">
            <div className="hr-modal-header">
              <div className="hr-modal-icon" style={{ background: "rgba(220,38,38,0.08)" }}><AlertTriangle size={20} color="#dc2626" /></div>
              <div style={{ flex: 1 }}><div className="hr-modal-title" style={{ color: "#dc2626" }}>Confirm Account Deletion</div></div>
              <button className="hr-drawer-close" onClick={() => { setShowDeleteModal(false); setDeleteText(""); }}><X size={14} /></button>
            </div>
            <div className="hr-modal-body">
              <p className="hr-modal-desc">This is irreversible. All recruitments, applications, and candidate data will be permanently deleted. Type <strong>delete</strong> to confirm.</p>
              <input className="hr-input" placeholder="Type 'delete' to confirm…" value={deleteText} onChange={e => setDeleteText(e.target.value)} id="delete-hr-confirm-input" style={{ borderColor: deleteText.toLowerCase() === "delete" ? "#dc2626" : "var(--hr-border)" }} />
            </div>
            <div className="hr-modal-footer">
              <button className="hr-btn hr-btn-secondary" onClick={() => { setShowDeleteModal(false); setDeleteText(""); }}>Cancel</button>
              <button className="hr-btn hr-btn-danger" disabled={deleteText.toLowerCase() !== "delete"} onClick={handleDeleteAccount} id="confirm-delete-hr-btn"><Trash2 size={13} /> Delete Account</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
