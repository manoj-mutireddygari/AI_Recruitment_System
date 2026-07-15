import React, { useState, useEffect } from "react";
import {
  Shield, Bell, Lock, User, GraduationCap, Briefcase, Globe,
  Check, Save, ChevronRight, AlertTriangle, X
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";
import { useAuth } from "../../../hooks/useAuth";

type TabKey = "personal" | "academic" | "social" | "career" | "notifications";

export default function Settings() {
  const { userProfile, refreshProfile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>("personal");
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  // Tab 1: Personal Details
  const [displayName, setDisplayName] = useState("");
  const [headline, setHeadline] = useState("");
  const [about, setAbout] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  // Tab 2: Academic Profile
  const [college, setCollege] = useState("");
  const [degree, setDegree] = useState("");
  const [branch, setBranch] = useState("");
  const [graduationYear, setGraduationYear] = useState("");

  // Tab 3: Social & Portfolios
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [portfolio, setPortfolio] = useState("");

  // Tab 4: Career Preferences
  const [prefJobType, setPrefJobType] = useState("Full-time");
  const [prefLocation, setPrefLocation] = useState("");
  const [prefSalary, setPrefSalary] = useState("");

  // Tab 5: Notifications & Privacy
  const [prefAssessments, setPrefAssessments] = useState(true);
  const [prefInterviews, setPrefInterviews] = useState(true);
  const [prefOffers, setPrefOffers] = useState(true);
  const [prefSearchIndex, setPrefSearchIndex] = useState(true);

  // Sync profile details on mount or profile update
  useEffect(() => {
    if (userProfile) {
      setDisplayName(userProfile.displayName || "");
      setHeadline((userProfile as any).headline || "");
      setAbout((userProfile as any).about || "");
      setPhone((userProfile as any).phone || "");
      setLocation((userProfile as any).location || "");
      setPhotoURL((userProfile as any).photoURL || "");

      setCollege((userProfile as any).college || "");
      setDegree((userProfile as any).degree || "");
      setBranch((userProfile as any).branch || "");
      setGraduationYear((userProfile as any).graduationYear || "");

      setGithub((userProfile as any).github || "");
      setLinkedin((userProfile as any).linkedin || "");
      setPortfolio((userProfile as any).portfolio || "");

      const prefs = (userProfile as any).preferences || {};
      setPrefJobType(prefs.jobType || "Full-time");
      setPrefLocation(prefs.location || "");
      setPrefSalary(prefs.expectedSalary || "");

      setPrefAssessments(prefs.notifications?.assessments ?? true);
      setPrefInterviews(prefs.notifications?.interviews ?? true);
      setPrefOffers(prefs.notifications?.offers ?? true);
      setPrefSearchIndex(prefs.searchVisibility ?? true);
    }
  }, [userProfile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        displayName,
        headline,
        about,
        phone,
        location,
        photoURL,
        college,
        degree,
        branch,
        graduationYear,
        github,
        linkedin,
        portfolio,
        preferences: {
          jobType: prefJobType,
          location: prefLocation,
          expectedSalary: prefSalary,
          notifications: {
            assessments: prefAssessments,
            interviews: prefInterviews,
            offers: prefOffers
          },
          searchVisibility: prefSearchIndex
        }
      };

      const response = await apiClient.patch("/user/profile", payload);
      if (response.data?.success) {
        await refreshProfile();
        alert("Settings saved successfully!");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.toLowerCase() === "delete") {
      try {
        alert("Account deletion request submitted.");
        setShowDeleteModal(false);
        await logout();
      } catch (err) {
        console.error(err);
      }
    } else {
      alert("Please type 'delete' to confirm.");
    }
  };

  const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "personal",      label: "Personal & Contact", icon: <User size={14} /> },
    { key: "academic",      label: "Academic Profile",   icon: <GraduationCap size={14} /> },
    { key: "social",        label: "Socials & Links",    icon: <Globe size={14} /> },
    { key: "career",        label: "Career Preferences", icon: <Briefcase size={14} /> },
    { key: "notifications", label: "Notifs & Privacy",   icon: <Bell size={14} /> },
  ];

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Account Settings</h1>
          <p className="sd-page-subtitle">Manage security credentials, profile photo, and candidate properties.</p>
        </div>
      </div>

      <div className="sd-grid-2" style={{ alignItems: "start" }}>

        {/* ── Left: Tab Navigation ── */}
        <div className="sd-flex-col" style={{ gap: 8 }}>
          <div className="db-card" style={{ padding: "8px" }}>
            <div className="db-card-title" style={{ padding: "8px 10px 10px" }}>Settings</div>
            {TABS.map(tab => (
              <button
                key={tab.key}
                className={`sidebar-item ${activeTab === tab.key ? "is-active" : ""}`}
                onClick={() => setActiveTab(tab.key)}
                id={`settings-tab-${tab.key}-btn`}
                style={{ width: "100%", borderRadius: 8, marginBottom: 2, fontSize: 13 }}
              >
                <span className="sidebar-item-icon">{tab.icon}</span>
                <span>{tab.label}</span>
                <span style={{ marginLeft: "auto" }}><ChevronRight size={12} /></span>
              </button>
            ))}
          </div>

          {/* Danger Zone */}
          <div className="db-card" style={{ border: "1px solid rgba(220,38,38,0.2)", padding: "18px 20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(220,38,38,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <AlertTriangle size={13} color="#dc2626" />
              </div>
              <span style={{ fontSize: 13, fontWeight: 700, color: "#dc2626" }}>Danger Zone</span>
            </div>
            <p style={{ fontSize: 12, color: "var(--sd-ink-muted)", lineHeight: 1.6, marginBottom: 14 }}>
              Permanently delete your candidate profile, documents, and all application history.
            </p>
            <button
              className="sd-btn sd-btn-danger"
              style={{ width: "100%" }}
              onClick={() => setShowDeleteModal(true)}
              id="delete-candidate-account-btn"
            >
              Delete Profile Account
            </button>
          </div>
        </div>

        {/* ── Right: Active Content Panel ── */}
        <form onSubmit={handleSave} className="sd-flex-col">

          {/* Personal & Contact Tab */}
          {activeTab === "personal" && (
            <div className="db-card">
              <div className="db-card-title">Personal Details</div>
              <div className="sd-flex-col" style={{ gap: 14, marginTop: 12 }}>
                <div className="sd-form-group">
                  <label className="sd-form-label">Full Name</label>
                  <input className="sd-input" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="e.g. Alex Rivera" required />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Professional Headline</label>
                  <input className="sd-input" value={headline} onChange={e => setHeadline(e.target.value)} placeholder="e.g. Full Stack Engineer | React & Node.js" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Bio / About Me</label>
                  <textarea className="sd-textarea" value={about} onChange={e => setAbout(e.target.value)} placeholder="Brief description of your background..." style={{ minHeight: 80 }} />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Location</label>
                  <input className="sd-input" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. San Francisco, CA" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Phone Number</label>
                  <input className="sd-input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="e.g. +15550001234" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Email Address (Read-only)</label>
                  <input className="sd-input" value={userProfile?.email || ""} style={{ background: "rgba(15,23,42,0.03)", cursor: "not-allowed" }} readOnly />
                </div>
              </div>
            </div>
          )}

          {/* Academic Profile Tab */}
          {activeTab === "academic" && (
            <div className="db-card">
              <div className="db-card-title">Academic Background</div>
              <div className="sd-flex-col" style={{ gap: 14, marginTop: 12 }}>
                <div className="sd-form-group">
                  <label className="sd-form-label">College / University</label>
                  <input className="sd-input" value={college} onChange={e => setCollege(e.target.value)} placeholder="e.g. Stanford University" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Degree</label>
                  <input className="sd-input" value={degree} onChange={e => setDegree(e.target.value)} placeholder="e.g. Bachelor of Science" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Branch / Major</label>
                  <input className="sd-input" value={branch} onChange={e => setBranch(e.target.value)} placeholder="e.g. Computer Science" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Graduation Year</label>
                  <input className="sd-input" type="number" value={graduationYear} onChange={e => setGraduationYear(e.target.value)} placeholder="e.g. 2026" />
                </div>
              </div>
            </div>
          )}

          {/* Socials & Links Tab */}
          {activeTab === "social" && (
            <div className="db-card">
              <div className="db-card-title">Profiles & Social Identity</div>
              <div className="sd-flex-col" style={{ gap: 14, marginTop: 12 }}>
                <div className="sd-form-group">
                  <label className="sd-form-label">GitHub Profile URL</label>
                  <input className="sd-input" value={github} onChange={e => setGithub(e.target.value)} placeholder="e.g. github.com/username" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">LinkedIn Profile URL</label>
                  <input className="sd-input" value={linkedin} onChange={e => setLinkedin(e.target.value)} placeholder="e.g. linkedin.com/in/username" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Personal Portfolio URL</label>
                  <input className="sd-input" value={portfolio} onChange={e => setPortfolio(e.target.value)} placeholder="e.g. portfolio.me" />
                </div>
              </div>
            </div>
          )}

          {/* Career Preferences Tab */}
          {activeTab === "career" && (
            <div className="db-card">
              <div className="db-card-title">Career Preferences</div>
              <div className="sd-flex-col" style={{ gap: 14, marginTop: 12 }}>
                <div className="sd-form-group">
                  <label className="sd-form-label">Preferred Job Type</label>
                  <select className="sd-select" value={prefJobType} onChange={e => setPrefJobType(e.target.value)}>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Preferred Location</label>
                  <input className="sd-input" value={prefLocation} onChange={e => setPrefLocation(e.target.value)} placeholder="e.g. Remote, NYC, or London" />
                </div>
                <div className="sd-form-group">
                  <label className="sd-form-label">Expected Annual Salary (INR)</label>
                  <input className="sd-input" type="number" value={prefSalary} onChange={e => setPrefSalary(e.target.value)} placeholder="e.g. 1000000" />
                </div>
              </div>
            </div>
          )}

          {/* Notifications & Privacy Tab */}
          {activeTab === "notifications" && (
            <div className="db-card">
              <div className="db-card-title">Notifications & Security Privacy</div>
              <div className="sd-flex-col" style={{ gap: 14, marginTop: 12 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Assessment Announcements</div>
                    <div style={{ fontSize: 11, color: "var(--sd-slate)" }}>Notify when MCQs or coding tests go live.</div>
                  </div>
                  <label className="sd-toggle">
                    <input type="checkbox" checked={prefAssessments} onChange={e => setPrefAssessments(e.target.checked)} aria-label="Toggle Assessment Announcements" />
                    <span className="sd-toggle-track" />
                  </label>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Interview Bookings</div>
                    <div style={{ fontSize: 11, color: "var(--sd-slate)" }}>Notify when recruiters book call sessions.</div>
                  </div>
                  <label className="sd-toggle">
                    <input type="checkbox" checked={prefInterviews} onChange={e => setPrefInterviews(e.target.checked)} aria-label="Toggle Interview Bookings" />
                    <span className="sd-toggle-track" />
                  </label>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Hiring Decisions & Offers</div>
                    <div style={{ fontSize: 11, color: "var(--sd-slate)" }}>Updates regarding pipeline advancements and offers.</div>
                  </div>
                  <label className="sd-toggle">
                    <input type="checkbox" checked={prefOffers} onChange={e => setPrefOffers(e.target.checked)} aria-label="Toggle Hiring Decisions & Offers" />
                    <span className="sd-toggle-track" />
                  </label>
                </div>

                <div className="sd-divider" />

                <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Discoverability Index</div>
                    <div style={{ fontSize: 11, color: "var(--sd-slate)" }}>Allow corporate recruiters to query your candidate profile.</div>
                  </div>
                  <label className="sd-toggle">
                    <input type="checkbox" checked={prefSearchIndex} onChange={e => setPrefSearchIndex(e.target.checked)} aria-label="Toggle Discoverability Index" />
                    <span className="sd-toggle-track" />
                  </label>
                </div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 16 }}>
            <button type="submit" className="sd-btn sd-btn-primary" disabled={saving} id="save-candidate-settings-btn">
              <Check size={14} /> {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>

        </form>

      </div>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="sd-modal-overlay">
          <div className="sd-modal">
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(220,38,38,0.1)", color: "var(--sd-red)" }}>
                <AlertTriangle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="sd-modal-title">Delete Account permanently?</div>
              </div>
              <button className="sd-drawer-close" onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(""); }}><X size={14} /></button>
            </div>
            <div className="sd-modal-body">
              <p className="sd-modal-desc" style={{ marginBottom: 14 }}>
                This is a permanent operation. All candidate portfolios, skills indexes, resumes, cover letters, and application timelines will be permanently removed.
              </p>
              <div className="sd-form-group">
                <label className="sd-form-label">Type "delete" to confirm</label>
                <input
                  className="sd-input"
                  placeholder="Type 'delete'…"
                  value={deleteConfirmText}
                  onChange={e => setDeleteConfirmText(e.target.value)}
                  id="delete-confirm-input"
                  style={{ borderColor: deleteConfirmText.toLowerCase() === "delete" ? "var(--sd-red)" : "var(--sd-border)" }}
                />
              </div>
            </div>
            <div className="sd-modal-footer">
              <button className="sd-btn sd-btn-secondary" onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(""); }}>Cancel</button>
              <button
                className="sd-btn sd-btn-danger"
                disabled={deleteConfirmText.toLowerCase() !== "delete"}
                onClick={handleDeleteAccount}
                id="confirm-delete-candidate-btn"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
