import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  ChevronRight, ChevronLeft, Check, RefreshCw, Upload,
  X, Plus, Eye, Copy, Briefcase, MapPin, Clock, IndianRupee,
  Users, FileText, Mail, Globe, Lock, Hash
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

type Step = 1 | 2 | 3;
type Visibility = "public" | "code" | "email" | "public_code" | "code_email";
type EmpType   = "Full-time" | "Part-time" | "Contract" | "Internship" | "";
type ExpLevel  = "Entry" | "Mid" | "Senior" | "Lead" | "Executive" | "";

interface FormData {
  title: string; department: string; location: string;
  empType: EmpType; expLevel: ExpLevel;
  salaryMin: string; salaryMax: string; vacancies: string;
  deadline: string; description: string;
  requiredSkills: string[]; preferredSkills: string[]; benefits: string[];
  visibility: Visibility; recruitmentCode: string;
  inviteEmails: string[]; inviteInput: string;
}

function generateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rand = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `ELV-${rand(2)}-2026-${rand(4)}`;
}

const DEPTS = ["Engineering", "Product", "Design", "Marketing", "Sales", "Finance", "Operations", "HR", "Legal", "Data Science"];
const BENEFITS_OPTS = ["Health Insurance", "Remote Work", "Stock Options", "Learning Budget", "401(k)", "Flexible Hours", "Paid Leave", "Gym Membership"];

const VIS_OPTIONS: { key: Visibility; label: string; icon: React.ComponentType<any>; desc: string }[] = [
  { key: "public",       label: "Public",              icon: Globe,  desc: "Anyone can find and apply"         },
  { key: "code",         label: "Recruitment Code",    icon: Hash,   desc: "Apply with unique code"             },
  { key: "email",        label: "Email Invitation",    icon: Mail,   desc: "Invited candidates only"            },
  { key: "public_code",  label: "Public + Code",       icon: Globe,  desc: "Public listing + code access"       },
  { key: "code_email",   label: "Code + Email",        icon: Lock,   desc: "Code access + email invitations"    },
];

const STEP_LABELS = ["Job Details", "Visibility & Access", "Review & Publish"];

export default function CreateRecruitment() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>(1);
  const [skillInput, setSkillInput] = useState("");
  const [prefInput,  setPrefInput]  = useState("");
  const [form, setForm] = useState<FormData>({
    title: "", department: "", location: "", empType: "", expLevel: "",
    salaryMin: "", salaryMax: "", vacancies: "", deadline: "", description: "",
    requiredSkills: [], preferredSkills: [], benefits: [],
    visibility: "public", recruitmentCode: generateCode(),
    inviteEmails: [], inviteInput: "",
  });
  const [publishing, setPublishing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof FormData, v: any) => setForm(p => ({ ...p, [k]: v }));

  const addSkill = (type: "req" | "pref") => {
    const val = type === "req" ? skillInput.trim() : prefInput.trim();
    if (!val) return;
    if (type === "req") { set("requiredSkills", [...form.requiredSkills, val]); setSkillInput(""); }
    else                { set("preferredSkills", [...form.preferredSkills, val]); setPrefInput(""); }
  };

  const addEmail = () => {
    const e = form.inviteInput.trim();
    if (!e || form.inviteEmails.includes(e)) return;
    set("inviteEmails", [...form.inviteEmails, e]);
    set("inviteInput", "");
  };

  const toggleBenefit = (b: string) =>
    set("benefits", form.benefits.includes(b) ? form.benefits.filter(x => x !== b) : [...form.benefits, b]);

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await apiClient.post("/hr/recruitments", {
        title: form.title,
        department: form.department,
        location: form.location,
        empType: form.empType,
        expLevel: form.expLevel,
        salaryMin: form.salaryMin,
        salaryMax: form.salaryMax,
        vacancies: form.vacancies,
        deadline: form.deadline,
        description: form.description,
        requiredSkills: form.requiredSkills,
        preferredSkills: form.preferredSkills,
        benefits: form.benefits,
        visibility: form.visibility,
        recruitmentCode: form.recruitmentCode,
        inviteEmails: form.inviteEmails
      });
      alert("Recruitment drive published successfully!");
      navigate("/hr/recruitments");
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to publish recruitment");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Create Recruitment</h1>
          <p className="hr-page-sub">Launch a new hiring drive with AI-powered assessments, invitations, and pipelines.</p>
        </div>
      </div>

      {/* Step Progress */}
      <div className="hr-steps" style={{ maxWidth: 540, margin: "0 auto 36px" }}>
        {STEP_LABELS.map((label, i) => {
          const n = (i + 1) as Step;
          const cls = step > n ? "done" : step === n ? "active" : "";
          return (
            <div key={label} className={`hr-step ${cls}`}>
              <div className="hr-step-dot">
                {step > n ? <Check size={14} /> : n}
              </div>
              <div className="hr-step-label">{label}</div>
            </div>
          );
        })}
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto" }}>

        {/* ── Step 1: Job Details ── */}
        {step === 1 && (
          <div className="hr-card">
            <div className="hr-card-title">Job Details</div>

            <div className="hr-grid-2" style={{ gap: 16, marginBottom: 16 }}>
              <div className="hr-form-group">
                <label className="hr-form-label">Job Title *</label>
                <input className="hr-input" placeholder="e.g. Senior Frontend Engineer" value={form.title} onChange={e => set("title", e.target.value)} id="job-title-input" />
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Department *</label>
                <select className="hr-select" style={{ width: "100%" }} value={form.department} onChange={e => set("department", e.target.value)} id="job-dept-select">
                  <option value="">Select department</option>
                  {DEPTS.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Location *</label>
                <div style={{ position: "relative" }}>
                  <MapPin size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input className="hr-input" style={{ paddingLeft: 32 }} placeholder="City, Country or Remote" value={form.location} onChange={e => set("location", e.target.value)} id="job-location-input" />
                </div>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Employment Type</label>
                <select className="hr-select" style={{ width: "100%" }} value={form.empType} onChange={e => set("empType", e.target.value as EmpType)} id="job-emptype-select">
                  <option value="">Select type</option>
                  {["Full-time","Part-time","Contract","Internship"].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Experience Level</label>
                <select className="hr-select" style={{ width: "100%" }} value={form.expLevel} onChange={e => set("expLevel", e.target.value as ExpLevel)} id="job-exp-select">
                  <option value="">Select level</option>
                  {["Entry","Mid","Senior","Lead","Executive"].map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Vacancies</label>
                <div style={{ position: "relative" }}>
                  <Users size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input className="hr-input" style={{ paddingLeft: 32 }} type="number" min={1} placeholder="1" value={form.vacancies} onChange={e => set("vacancies", e.target.value)} id="job-vacancies-input" />
                </div>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Salary Min (INR/yr)</label>
                <div style={{ position: "relative" }}>
                  <IndianRupee size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input className="hr-input" style={{ paddingLeft: 28 }} placeholder="6,00,000" value={form.salaryMin} onChange={e => set("salaryMin", e.target.value)} id="salary-min-input" />
                </div>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Salary Max (INR/yr)</label>
                <div style={{ position: "relative" }}>
                  <IndianRupee size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input className="hr-input" style={{ paddingLeft: 28 }} placeholder="12,00,000" value={form.salaryMax} onChange={e => set("salaryMax", e.target.value)} id="salary-max-input" />
                </div>
              </div>
              <div className="hr-form-group">
                <label className="hr-form-label">Application Deadline</label>
                <div style={{ position: "relative" }}>
                  <Clock size={13} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                  <input className="hr-input" style={{ paddingLeft: 32 }} type="date" value={form.deadline} onChange={e => set("deadline", e.target.value)} id="job-deadline-input" />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="hr-form-group" style={{ marginBottom: 16 }}>
              <label className="hr-form-label">Job Description *</label>
              <textarea className="hr-textarea" style={{ minHeight: 140 }} placeholder="Describe the role, responsibilities, team culture, and what makes this opportunity exciting…" value={form.description} onChange={e => set("description", e.target.value)} id="job-desc-textarea" />
            </div>

            {/* Required Skills */}
            <div className="hr-form-group" style={{ marginBottom: 16 }}>
              <label className="hr-form-label">Required Skills</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                {form.requiredSkills.map(s => (
                  <span key={s} className="hr-tag blue" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    {s}
                    <button onClick={() => set("requiredSkills", form.requiredSkills.filter(x => x !== s))} style={{ border: "none", background: "none", color: "#dc2626", cursor: "pointer", padding: 0, lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input className="hr-input" placeholder="Add skill (e.g. TypeScript)…" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill("req"))} id="req-skill-input" />
                <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => addSkill("req")} id="add-req-skill-btn"><Plus size={13} /></button>
              </div>
            </div>

            {/* Preferred Skills */}
            <div className="hr-form-group" style={{ marginBottom: 16 }}>
              <label className="hr-form-label">Preferred Skills</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                {form.preferredSkills.map(s => (
                  <span key={s} className="hr-tag purple" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    {s}
                    <button onClick={() => set("preferredSkills", form.preferredSkills.filter(x => x !== s))} style={{ border: "none", background: "none", color: "#dc2626", cursor: "pointer", padding: 0, lineHeight: 1 }}>×</button>
                  </span>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input className="hr-input" placeholder="Add preferred skill…" value={prefInput} onChange={e => setPrefInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addSkill("pref"))} id="pref-skill-input" />
                <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => addSkill("pref")}><Plus size={13} /></button>
              </div>
            </div>

            {/* Benefits */}
            <div className="hr-form-group" style={{ marginBottom: 20 }}>
              <label className="hr-form-label">Benefits</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 6 }}>
                {BENEFITS_OPTS.map(b => (
                  <button key={b} onClick={() => toggleBenefit(b)}
                    className={form.benefits.includes(b) ? "hr-btn hr-btn-primary hr-btn-sm" : "hr-btn hr-btn-secondary hr-btn-sm"}
                    type="button"
                  >
                    {form.benefits.includes(b) && <Check size={11} />} {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Attachments */}
            <div className="hr-form-group" style={{ marginBottom: 24 }}>
              <label className="hr-form-label">Attachments (optional)</label>
              <div
                style={{ border: "2px dashed var(--hr-border)", borderRadius: 10, padding: "20px 16px", textAlign: "center", cursor: "pointer", background: "rgba(15,23,42,0.01)" }}
                onClick={() => fileRef.current?.click()}
                id="attachment-drop-zone"
              >
                <Upload size={18} color="#94a3b8" style={{ marginBottom: 6 }} />
                <div style={{ fontSize: 12, color: "var(--hr-slate)" }}>Drop files or click to upload (PDF, DOCX)</div>
              </div>
              <input ref={fileRef} type="file" style={{ display: "none" }} multiple accept=".pdf,.docx" />
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button className="hr-btn hr-btn-primary" onClick={() => setStep(2)} id="step1-next-btn">
                Next: Visibility <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ── Step 2: Visibility & Access ── */}
        {step === 2 && (
          <div className="hr-card">
            <div className="hr-card-title">Visibility & Access Control</div>

            {/* Visibility options */}
            <div className="hr-col" style={{ gap: 10, marginBottom: 28 }}>
              {VIS_OPTIONS.map(opt => {
                const Icon = opt.icon;
                const active = form.visibility === opt.key;
                return (
                  <div key={opt.key}
                    onClick={() => set("visibility", opt.key)}
                    style={{
                      display: "flex", alignItems: "center", gap: 14, padding: "12px 14px",
                      borderRadius: 10, cursor: "pointer",
                      border: `1px solid ${active ? "rgba(37,99,235,0.4)" : "var(--hr-border)"}`,
                      background: active ? "rgba(37,99,235,0.04)" : "#fff",
                      transition: "all .18s"
                    }}
                    id={`vis-${opt.key}-option`}
                  >
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: active ? "rgba(37,99,235,0.1)" : "rgba(15,23,42,0.04)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={16} color={active ? "var(--hr-blue)" : "var(--hr-slate)"} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: active ? "var(--hr-blue)" : "var(--hr-ink)" }}>{opt.label}</div>
                      <div style={{ fontSize: 11.5, color: "var(--hr-slate)" }}>{opt.desc}</div>
                    </div>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${active ? "var(--hr-blue)" : "var(--hr-border)"}`, background: active ? "var(--hr-blue)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {active && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#fff" }} />}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recruitment Code */}
            {(form.visibility === "code" || form.visibility === "public_code" || form.visibility === "code_email") && (
              <div style={{ marginBottom: 28, padding: 20, background: "rgba(37,99,235,0.03)", border: "1px solid rgba(37,99,235,0.12)", borderRadius: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--hr-blue)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 10 }}>Recruitment Code</div>
                <div className="hr-code">{form.recruitmentCode}</div>
                <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 10 }}>
                  <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => set("recruitmentCode", generateCode())} id="regenerate-code-btn">
                    <RefreshCw size={12} /> Regenerate
                  </button>
                  <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => navigator.clipboard?.writeText(form.recruitmentCode)} id="copy-code-btn">
                    <Copy size={12} /> Copy
                  </button>
                </div>
                <p style={{ fontSize: 11, color: "var(--hr-slate)", textAlign: "center", marginTop: 8 }}>
                  Share this code with candidates. Only those with this code can apply.
                </p>
              </div>
            )}

            {/* Email Invitations */}
            {(form.visibility === "email" || form.visibility === "code_email") && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 14 }}>Email Invitations</div>

                {/* Manual entry */}
                <div className="hr-form-group" style={{ marginBottom: 14 }}>
                  <label className="hr-form-label">Add Email Addresses</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      className="hr-input"
                      placeholder="candidate@email.com"
                      value={form.inviteInput}
                      onChange={e => set("inviteInput", e.target.value)}
                      onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addEmail())}
                      id="invite-email-input"
                    />
                    <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={addEmail} id="add-email-btn"><Plus size={13} /></button>
                  </div>
                </div>

                {/* Email list */}
                {form.inviteEmails.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                    {form.inviteEmails.map(e => (
                      <span key={e} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "4px 10px", background: "rgba(37,99,235,0.08)", color: "var(--hr-blue)", borderRadius: 6, fontSize: 12, fontWeight: 500 }}>
                        <Mail size={11} /> {e}
                        <button onClick={() => set("inviteEmails", form.inviteEmails.filter(x => x !== e))} style={{ border: "none", background: "none", color: "#dc2626", cursor: "pointer", padding: 0 }}>×</button>
                      </span>
                    ))}
                  </div>
                )}

                {/* CSV / Excel upload */}
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="hr-btn hr-btn-secondary hr-btn-sm" id="upload-csv-btn"><Upload size={12} /> Upload CSV</button>
                  <button className="hr-btn hr-btn-secondary hr-btn-sm" id="upload-excel-btn"><Upload size={12} /> Upload Excel</button>
                </div>

                {/* Preview */}
                <div style={{ marginTop: 16, padding: 14, background: "rgba(15,23,42,0.02)", borderRadius: 10, border: "1px solid var(--hr-border)" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--hr-slate)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Invitation Email Preview</div>
                  <div style={{ fontSize: 12.5, color: "var(--hr-muted)", lineHeight: 1.7 }}>
                    <strong style={{ color: "var(--hr-ink)" }}>Subject:</strong> You're invited to apply — {form.title || "[Job Title]"}<br />
                    <strong style={{ color: "var(--hr-ink)" }}>Body:</strong> You have been invited to apply for the <em>{form.title || "[Job Title]"}</em> position at Elevate. Click the link below to access your application. ✉
                  </div>
                  <div style={{ fontSize: 11, color: "var(--hr-blue)", marginTop: 8, fontWeight: 500 }}>{form.inviteEmails.length} recipient{form.inviteEmails.length !== 1 ? "s" : ""} — emails will be sent after publishing.</div>
                </div>
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="hr-btn hr-btn-secondary" onClick={() => setStep(1)} id="step2-back-btn"><ChevronLeft size={14} /> Back</button>
              <button className="hr-btn hr-btn-primary" onClick={() => setStep(3)} id="step2-next-btn">Review & Publish <ChevronRight size={14} /></button>
            </div>
          </div>
        )}

        {/* ── Step 3: Review & Publish ── */}
        {step === 3 && (
          <div className="hr-card">
            <div className="hr-card-title">Review & Publish</div>

            <div className="hr-col" style={{ gap: 16, marginBottom: 24 }}>
              {/* Job Summary */}
              <div style={{ padding: "16px 18px", background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)", borderRadius: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 12 }}>Job Summary</div>
                {[
                  { k: "Job Title",    v: form.title       || "—" },
                  { k: "Department",   v: form.department  || "—" },
                  { k: "Location",     v: form.location    || "—" },
                  { k: "Type",         v: form.empType     || "—" },
                  { k: "Experience",   v: form.expLevel    || "—" },
                  { k: "Salary",       v: form.salaryMin && form.salaryMax ? `₹${form.salaryMin} – ₹${form.salaryMax}` : "—" },
                  { k: "Vacancies",    v: form.vacancies   || "—" },
                  { k: "Deadline",     v: form.deadline    || "—" },
                ].map(r => (
                  <div className="hr-kv" key={r.k}>
                    <span className="hr-kv-k">{r.k}</span>
                    <span className="hr-kv-v">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Skills */}
              {form.requiredSkills.length > 0 && (
                <div style={{ padding: "14px 18px", background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)", borderRadius: 10 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--hr-slate)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Required Skills</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {form.requiredSkills.map(s => <span key={s} className="hr-tag blue">{s}</span>)}
                  </div>
                </div>
              )}

              {/* Visibility Summary */}
              <div style={{ padding: "14px 18px", background: "rgba(37,99,235,0.03)", border: "1px solid rgba(37,99,235,0.12)", borderRadius: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--hr-blue)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.05em" }}>Access Control</div>
                <div className="hr-kv">
                  <span className="hr-kv-k">Visibility</span>
                  <span className="hr-kv-v">{VIS_OPTIONS.find(v => v.key === form.visibility)?.label}</span>
                </div>
                {form.recruitmentCode && (form.visibility === "code" || form.visibility === "public_code" || form.visibility === "code_email") && (
                  <div className="hr-kv">
                    <span className="hr-kv-k">Code</span>
                    <span className="hr-kv-v" style={{ fontFamily: "monospace", fontWeight: 700, color: "var(--hr-blue)" }}>{form.recruitmentCode}</span>
                  </div>
                )}
                {form.inviteEmails.length > 0 && (
                  <div className="hr-kv">
                    <span className="hr-kv-k">Invitations</span>
                    <span className="hr-kv-v">{form.inviteEmails.length} email(s) queued</span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <button className="hr-btn hr-btn-secondary" onClick={() => setStep(2)}><ChevronLeft size={14} /> Back</button>
              <button className="hr-btn hr-btn-primary" disabled={publishing || !form.title} onClick={handlePublish} id="publish-recruitment-btn">
                {publishing ? <><RefreshCw size={13} style={{ animation: "spin 1s linear infinite" }} /> Publishing…</> : <><Check size={13} /> Publish Recruitment</>}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
