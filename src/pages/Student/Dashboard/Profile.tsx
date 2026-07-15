import { useState, useEffect } from "react";
import { gsap } from "gsap";
import {
  User, Mail, MapPin, Phone, Briefcase, GraduationCap,
  Globe, Plus, Trash2, Check, Code, ExternalLink
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";
import { useAuth } from "../../../hooks/useAuth";

interface CustomIconProps extends React.SVGProps<SVGSVGElement> { size?: number | string; }

const Github = ({ size = 16, ...props }: CustomIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const Linkedin = ({ size = 16, ...props }: CustomIconProps) => (
  <svg viewBox="0 0 24 24" width={size} height={size} stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

interface Skill { name: string; category: "Languages" | "Frameworks" | "Tools"; }

const SKILL_BG: Record<string, { bg: string; color: string }> = {
  Languages:  { bg: "rgba(37,99,235,0.08)",  color: "#2563eb" },
  Frameworks: { bg: "rgba(124,58,237,0.08)", color: "#7c3aed" },
  Tools:      { bg: "rgba(5,150,105,0.08)",  color: "#059669" },
};

export default function Profile() {
  const { userProfile, refreshProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"professional" | "skills" | "projects">("professional");
  const [saving, setSaving] = useState(false);

  const [profileData, setProfileData] = useState({
    name: "",
    headline: "",
    email: "",
    phone: "",
    location: "",
    github: "",
    linkedin: "",
    portfolio: "",
    education: [] as { school: string; degree: string; period: string }[],
    experience: [] as { company: string; role: string; period: string }[],
  });

  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState([] as { title: string; desc: string; link: string }[]);

  const [newSkill, setNewSkill]       = useState("");
  const [newSkillCat, setNewSkillCat] = useState<"Languages" | "Frameworks" | "Tools">("Languages");

  // Load from auth user profile on mount
  useEffect(() => {
    if (userProfile) {
      setProfileData({
        name: userProfile.displayName || "",
        email: userProfile.email || "",
        phone: (userProfile as any).phone || "",
        location: (userProfile as any).location || "",
        headline: (userProfile as any).headline || "",
        github: (userProfile as any).github || "",
        linkedin: (userProfile as any).linkedin || "",
        portfolio: (userProfile as any).portfolio || "",
        education: (userProfile as any).education || [],
        experience: (userProfile as any).experience || [],
      });
      setSkills((userProfile as any).skills || []);
      setProjects((userProfile as any).projects || []);
    }
  }, [userProfile]);

  useEffect(() => {
    gsap.fromTo(
      ".profile-card-anim",
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power2.out" }
    );
  }, [activeTab]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const response = await apiClient.patch("/user/profile", {
        displayName: profileData.name,
        phone: profileData.phone,
        location: profileData.location,
        headline: profileData.headline,
        github: profileData.github,
        linkedin: profileData.linkedin,
        portfolio: profileData.portfolio,
        education: profileData.education,
        experience: profileData.experience,
        skills,
        projects
      });

      if (response.data?.success) {
        await refreshProfile();
        setIsEditing(false);
        alert("Profile saved successfully!");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setSkills(prev => [...prev, { name: newSkill.trim(), category: newSkillCat }]);
    setNewSkill("");
  };

  const removeSkill = (index: number) => {
    setSkills(prev => prev.filter((_, i) => i !== index));
  };

  const TABS = [
    { key: "professional" as const, label: "Experience & Education" },
    { key: "skills"       as const, label: "Skills Matrix"          },
    { key: "projects"     as const, label: "Projects"               },
  ];

  return (
    <div className="sd-page">
      {/* Page Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">My Profile</h1>
          <p className="sd-page-subtitle">Manage your candidate portfolio, credentials, and professional details.</p>
        </div>
        <div className="sd-page-actions">
          {isEditing ? (
            <>
              <button className="sd-btn sd-btn-secondary sd-btn-sm" onClick={() => setIsEditing(false)} id="cancel-profile-edit-btn">
                Cancel
              </button>
              <button className="sd-btn sd-btn-primary sd-btn-sm" onClick={handleSave} disabled={saving} id="save-profile-btn">
                <Check size={13} />
                {saving ? "Saving…" : "Save Changes"}
              </button>
            </>
          ) : (
            <button className="sd-btn sd-btn-primary sd-btn-sm" onClick={() => setIsEditing(true)} id="edit-profile-btn">
              Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="sd-grid-2" style={{ alignItems: "start" }}>

        {/* ── Left Column ── */}
        <div className="sd-flex-col">

          {/* Identity Card */}
          <div className="db-card profile-card-anim">
            {/* Avatar + Name */}
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              textAlign: "center", paddingBottom: 20, borderBottom: "1px solid var(--sd-border)", marginBottom: 20
            }}>
              <div style={{
                width: 80, height: 80, borderRadius: "50%",
                background: "rgba(37,99,235,0.08)",
                border: "2px solid rgba(37,99,235,0.2)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 28, fontWeight: 800, color: "var(--sd-blue)", marginBottom: 14
              }}>
                {profileData.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
              </div>

              {isEditing ? (
                <div className="sd-flex-col" style={{ gap: 8, width: "100%", alignItems: "center" }}>
                  <input
                    className="sd-input"
                    style={{ textAlign: "center", fontWeight: 700, fontSize: 15 }}
                    value={profileData.name}
                    onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                    aria-label="Full name"
                  />
                  <input
                    className="sd-input"
                    style={{ textAlign: "center", fontSize: 12 }}
                    value={profileData.headline}
                    onChange={e => setProfileData({ ...profileData, headline: e.target.value })}
                    aria-label="Professional headline"
                  />
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "var(--sd-ink)", marginBottom: 4 }}>{profileData.name}</div>
                  <div style={{ fontSize: 12, color: "var(--sd-slate)", fontWeight: 500 }}>{profileData.headline || "No headline set"}</div>
                  <div style={{ marginTop: 10 }}>
                    <span className="sd-badge active">Candidate</span>
                  </div>
                </>
              )}
            </div>

            {/* Contact Info */}
            <div className="db-card-title">Contact</div>
            <div className="sd-flex-col" style={{ gap: 10 }}>
              {[
                { icon: Mail,  label: "Email",    val: profileData.email,    key: "email",    disabled: true },
                { icon: Phone, label: "Phone",    val: profileData.phone,    key: "phone"    },
                { icon: MapPin,label: "Location", val: profileData.location, key: "location" },
              ].map(({ icon: Icon, label, val, key, disabled }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(37,99,235,0.07)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={13} color="var(--sd-blue)" />
                  </div>
                  {isEditing && !disabled ? (
                    <input
                      className="sd-input"
                      value={val}
                      onChange={e => setProfileData({ ...profileData, [key]: e.target.value })}
                      aria-label={label}
                      style={{ fontSize: 12 }}
                    />
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--sd-ink-muted)" }}>{val || "Not specified"}</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Social Profiles */}
          <div className="db-card profile-card-anim">
            <div className="db-card-title" style={{ marginBottom: 14 }}>Professional Profiles</div>
            <div className="sd-flex-col" style={{ gap: 10 }}>
              {[
                { icon: Github,   label: "GitHub",    val: profileData.github,    key: "github",    color: "var(--sd-ink)" },
                { icon: Linkedin, label: "LinkedIn",  val: profileData.linkedin,  key: "linkedin",  color: "#0077b5"       },
                { icon: Globe,    label: "Portfolio", val: profileData.portfolio, key: "portfolio", color: "var(--sd-blue)" },
              ].map(({ icon: Icon, label, val, key, color }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(15,23,42,0.04)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={14} style={{ color }} />
                  </div>
                  {isEditing ? (
                    <input
                      className="sd-input"
                      value={val}
                      onChange={e => setProfileData({ ...profileData, [key]: e.target.value })}
                      aria-label={label}
                      style={{ fontSize: 12 }}
                    />
                  ) : (
                    <span style={{ fontSize: 12, color: "var(--sd-ink-muted)", wordBreak: "break-all" }}>{val || "Not set"}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Column ── */}
        <div className="db-card profile-card-anim" style={{ padding: 0, overflow: "hidden" }}>
          {/* Tab Bar */}
          <div style={{ padding: "16px 20px 0", borderBottom: "1px solid var(--sd-border)" }}>
            <div style={{ display: "flex", gap: 2, background: "rgba(15,23,42,0.04)", borderRadius: 10, padding: 4, width: "fit-content" }}>
              {TABS.map(t => (
                <button
                  key={t.key}
                  className={`sd-tab ${activeTab === t.key ? "is-active" : ""}`}
                  onClick={() => setActiveTab(t.key)}
                  id={`profile-tab-${t.key}-btn`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ padding: 24 }}>

            {/* ── Professional Tab ── */}
            {activeTab === "professional" && (
              <div className="sd-flex-col" style={{ gap: 28 }}>
                {/* Experience */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(37,99,235,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Briefcase size={13} color="var(--sd-blue)" />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Professional Experience</span>
                  </div>
                  {profileData.experience.length === 0 ? (
                    <p style={{ fontSize: 12, color: "var(--sd-slate)", fontStyle: "italic" }}>No experience added yet.</p>
                  ) : (
                    <div className="sd-timeline">
                      {profileData.experience.map((exp, i, arr) => (
                        <div key={i} className="sd-timeline-item">
                          <div className="sd-timeline-left">
                            <div className="sd-timeline-dot" style={{ background: "rgba(37,99,235,0.1)", color: "var(--sd-blue)", fontSize: 10, fontWeight: 700 }}>{i + 1}</div>
                            {i < arr.length - 1 && <div className="sd-timeline-line" />}
                          </div>
                          <div className="sd-timeline-content">
                            <div className="sd-timeline-title">{exp.role}</div>
                            <div className="sd-timeline-time">{exp.company} · {exp.period}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="sd-divider" style={{ margin: 0 }} />

                {/* Education */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(124,58,237,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <GraduationCap size={13} color="#7c3aed" />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: "var(--sd-ink)" }}>Education</span>
                  </div>
                  {profileData.education.length === 0 ? (
                    <p style={{ fontSize: 12, color: "var(--sd-slate)", fontStyle: "italic" }}>No education details added yet.</p>
                  ) : (
                    <div className="sd-timeline">
                      {profileData.education.map((edu, i, arr) => (
                        <div key={i} className="sd-timeline-item">
                          <div className="sd-timeline-left">
                            <div className="sd-timeline-dot" style={{ background: "rgba(124,58,237,0.1)", color: "#7c3aed", fontSize: 10, fontWeight: 700 }}>{i + 1}</div>
                            {i < arr.length - 1 && <div className="sd-timeline-line" />}
                          </div>
                          <div className="sd-timeline-content">
                            <div className="sd-timeline-title">{edu.degree}</div>
                            <div className="sd-timeline-time">{edu.school} · {edu.period}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ── Skills Tab ── */}
            {activeTab === "skills" && (
              <div className="sd-flex-col" style={{ gap: 24 }}>
                {isEditing && (
                  <form onSubmit={handleAddSkill} style={{ display: "flex", gap: 10, flexWrap: "wrap", background: "rgba(15,23,42,0.02)", border: "1px solid var(--sd-border)", padding: 14, borderRadius: 12 }}>
                    <input
                      className="sd-input"
                      style={{ flex: 1, minWidth: 160 }}
                      placeholder="e.g. TypeScript, Docker, Figma"
                      value={newSkill}
                      onChange={e => setNewSkill(e.target.value)}
                    />
                    <select
                      className="sd-select"
                      value={newSkillCat}
                      onChange={e => setNewSkillCat(e.target.value as any)}
                    >
                      <option value="Languages">Languages</option>
                      <option value="Frameworks">Frameworks</option>
                      <option value="Tools">Tools</option>
                    </select>
                    <button type="submit" className="sd-btn sd-btn-primary sd-btn-sm" style={{ gap: 4 }}>
                      <Plus size={13} /> Add
                    </button>
                  </form>
                )}

                {/* Categorized Skills */}
                {(["Languages", "Frameworks", "Tools"] as const).map(cat => {
                  const items = skills.filter(s => s.category === cat);
                  const meta = SKILL_BG[cat];
                  return (
                    <div key={cat}>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--sd-slate)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 10 }}>{cat}</div>
                      {items.length === 0 ? (
                        <p style={{ fontSize: 12, color: "var(--sd-slate)", fontStyle: "italic", margin: "0 0 16px 0" }}>None added</p>
                      ) : (
                        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                          {skills.map((s, idx) => {
                            if (s.category !== cat) return null;
                            return (
                              <div key={idx} style={{
                                display: "flex", alignItems: "center", gap: 6,
                                background: meta.bg, color: meta.color,
                                padding: "5px 10px", borderRadius: 8, fontSize: 12, fontWeight: 600
                              }}>
                                {s.name}
                                {isEditing && (
                                  <button type="button" onClick={() => removeSkill(idx)} style={{ background: "none", border: "none", padding: 0, display: "flex", cursor: "pointer", color: "inherit" }}>
                                    <Trash2 size={11} />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── Projects Tab ── */}
            {activeTab === "projects" && (
              <div className="sd-flex-col" style={{ gap: 16 }}>
                {projects.length === 0 ? (
                  <p style={{ fontSize: 12, color: "var(--sd-slate)", fontStyle: "italic" }}>No projects added yet.</p>
                ) : (
                  projects.map((proj, idx) => (
                    <div key={idx} className="sd-job-card" style={{ cursor: "default", padding: 16 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sd-ink)" }}>{proj.title}</div>
                          <p style={{ fontSize: 12, color: "var(--sd-ink-muted)", marginTop: 6, lineHeight: 1.5 }}>{proj.desc}</p>
                        </div>
                        {proj.link && (
                          <a href={`https://${proj.link}`} target="_blank" rel="noreferrer" style={{ color: "var(--sd-blue)" }}>
                            <ExternalLink size={14} />
                          </a>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
