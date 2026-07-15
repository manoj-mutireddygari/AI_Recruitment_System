import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import {
  Search, X, MapPin, Building2, Clock, Briefcase, IndianRupee,
  Users, CheckCircle, ChevronDown, Filter
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

type Industry = "" | "Technology" | "Finance" | "Healthcare" | "E-commerce" | "Manufacturing" | "Education";
type WorkType = "" | "Full-time" | "Part-time" | "Contract" | "Internship";

interface Job {
  id: string;
  title: string;
  company: string;
  companyName?: string;
  industry: Industry;
  location: string;
  type: WorkType;
  empType?: string;
  salary: string;
  postedDays: number;
  applicants: number;
  rounds: string[];
  skills: string[];
  description: string;
  deadline: string;
}

export default function JoinRecruitment() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [search, setSearch] = useState("");
  const [industry, setIndustry] = useState<Industry>("");
  const [workType, setWorkType] = useState<WorkType>("");
  const [selected, setSelected] = useState<Job | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyNote, setApplyNote] = useState("");
  const [documents, setDocuments] = useState<any[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const fetchJobs = async () => {
    try {
      const response = await apiClient.get("/student/recruitments/open");
      if (response.data?.success) {
        const mapped = response.data.data.map((j: any) => ({
          id: j.id,
          title: j.title,
          company: j.companyName || j.company || "Company",
          industry: j.industry || "Technology",
          location: j.location,
          type: j.empType || j.type || "Full-time",
          salary: j.salary,
          postedDays: 1,
          applicants: j.applicants || 0,
          rounds: j.rounds || [],
          skills: j.skills || [],
          description: j.description || "",
          deadline: j.deadline || ""
        }));
        setJobs(mapped);
      }
    } catch (err) {
      console.error("Failed to load jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    try {
      const response = await apiClient.get("/student/documents");
      if (response.data?.success) {
        setDocuments(response.data.data || []);
      }
    } catch (err) {
      console.error("Failed to load documents:", err);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchDocuments();
  }, []);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  }, [selected]);

  const filtered = jobs.filter(j =>
    (industry === "" || j.industry === industry) &&
    (workType === "" || j.type === workType) &&
    (search === "" || j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.skills.some(s => s.toLowerCase().includes(search.toLowerCase())))
  );

  const handleApplySubmit = async () => {
    if (!selected) return;
    if (!selectedResumeId) {
      alert("Please upload a resume in the Documents section and select it to apply.");
      return;
    }
    setApplying(true);
    try {
      await apiClient.post(`/student/applications/${selected.id}/apply`, {
        coverNote: applyNote,
        resumeId: selectedResumeId
      });
      alert("Application submitted successfully!");
      fetchJobs();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to submit application");
    } finally {
      setApplying(false);
      setShowApplyModal(false);
      setSelected(null);
      setApplyNote("");
      setSelectedResumeId("");
    }
  };

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Join Recruitment</h1>
          <p className="sd-page-subtitle">Browse open positions from verified organizations and apply to kickstart your journey.</p>
        </div>
        <div style={{ padding: "8px 14px", background: "rgba(37,99,235,0.06)", border: "1px solid rgba(37,99,235,0.15)", borderRadius: 8, fontSize: 12, color: "var(--sd-blue)", fontWeight: 500 }}>
          {jobs.length} open positions
        </div>
      </div>

      {/* Filters */}
      <div className="sd-filter-bar">
        <div className="sd-search-wrap" style={{ maxWidth: 380 }}>
          <Search size={14} className="sd-search-icon" />
          <input
            className="sd-input"
            placeholder="Search by role, company, or skill..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="join-search-input"
          />
        </div>
        <select className="sd-select" value={industry} onChange={e => setIndustry(e.target.value as Industry)} id="join-industry-filter">
          <option value="">All Industries</option>
          <option>Technology</option>
          <option>Finance</option>
          <option>Healthcare</option>
          <option>E-commerce</option>
          <option>Manufacturing</option>
          <option>Education</option>
        </select>
        <select className="sd-select" value={workType} onChange={e => setWorkType(e.target.value as WorkType)} id="join-worktype-filter">
          <option value="">All Types</option>
          <option>Full-time</option>
          <option>Part-time</option>
          <option>Contract</option>
          <option>Internship</option>
        </select>
        {(search || industry || workType) && (
          <button className="sd-btn sd-btn-ghost sd-btn-sm" onClick={() => { setSearch(""); setIndustry(""); setWorkType(""); }}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Job Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--sd-slate)" }}>Loading positions...</div>
      ) : filtered.length === 0 ? (
        <div className="db-card">
          <div className="sd-empty-state">
            <div className="sd-empty-icon">
              <Briefcase size={22} />
            </div>
            <p className="sd-empty-title">No open positions at this time</p>
            <p className="sd-empty-desc">
              Verified organizations will post job openings here once the platform is live. Check back regularly — new positions are added as companies begin their recruitment cycles.
            </p>
          </div>
        </div>
      ) : (
        <div className="sd-grid-auto">
          {filtered.map(job => (
            <div key={job.id} className="sd-job-card" onClick={() => setSelected(job)}>
              {/* Top */}
              <div className="sd-job-card-top">
                <div style={{ display: "flex", gap: 12 }}>
                  <div className="sd-job-company-avatar">{job.company.charAt(0)}</div>
                  <div>
                    <div className="sd-job-title">{job.title}</div>
                    <div className="sd-job-company">{job.company}</div>
                  </div>
                </div>
                <span className="sd-badge active">Open</span>
              </div>

              {/* Meta */}
              <div className="sd-job-meta">
                <span className="sd-job-meta-item"><MapPin size={11} />{job.location}</span>
                <span className="sd-job-meta-item"><Briefcase size={11} />{job.type}</span>
                <span className="sd-job-meta-item"><IndianRupee size={11} />{job.salary}</span>
                <span className="sd-job-meta-item"><Users size={11} />{job.applicants} applicants</span>
              </div>

              {/* Skills */}
              <div className="sd-job-tags">
                {job.skills.slice(0, 4).map(s => <span key={s} className="sd-job-tag">{s}</span>)}
                {job.skills.length > 4 && <span className="sd-job-tag">+{job.skills.length - 4}</span>}
              </div>

              {/* Footer */}
              <div className="sd-job-footer">
                <span style={{ fontSize: 11, color: "var(--sd-slate)" }}>
                  <Clock size={10} style={{ display: "inline", marginRight: 3 }} />
                  Posted {job.postedDays}d ago · Deadline: {job.deadline}
                </span>
                <button
                  className="sd-btn sd-btn-primary sd-btn-sm"
                  id={`apply-${job.id}-btn`}
                  onClick={e => { e.stopPropagation(); setSelected(job); setShowApplyModal(true); }}
                >
                  Apply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Job Drawer */}
      {selected && !showApplyModal && (
        <>
          <div className="sd-drawer-overlay" onClick={() => setSelected(null)} />
          <div ref={drawerRef} className="sd-drawer">
            <div className="sd-drawer-header">
              <div className="sd-drawer-title">{selected.title}</div>
              <button className="sd-drawer-close" onClick={() => setSelected(null)} id="close-job-detail-btn"><X size={14} /></button>
            </div>
            <div className="sd-drawer-body">
              {/* Company Row */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                <div className="sd-job-company-avatar" style={{ width: 52, height: 52, fontSize: 20, borderRadius: 14 }}>
                  {selected.company.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--sd-ink)" }}>{selected.company}</div>
                  <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>{selected.industry} · {selected.location}</div>
                  <div style={{ marginTop: 8 }}>
                    <span className="sd-badge active" style={{ fontSize: 11 }}>Open</span>
                  </div>
                </div>
              </div>

              {/* Key Info */}
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div className="db-card-title">Position Details</div>
                {[
                  { k: "Role",       v: selected.title },
                  { k: "Type",       v: selected.type },
                  { k: "Salary",     v: selected.salary },
                  { k: "Applicants", v: String(selected.applicants) },
                  { k: "Deadline",   v: selected.deadline },
                ].map(r => (
                  <div className="sd-kv-row" key={r.k}>
                    <span className="sd-kv-key">{r.k}</span>
                    <span className="sd-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Skills */}
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div className="db-card-title">Required Skills</div>
                <div className="sd-job-tags" style={{ marginTop: 8 }}>
                  {selected.skills.map(s => <span key={s} className="sd-job-tag">{s}</span>)}
                </div>
              </div>

              {/* Description */}
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div className="db-card-title">Job Description</div>
                <p style={{ fontSize: 13, color: "var(--sd-ink-muted)", lineHeight: 1.7 }}>
                  {selected.description || "Full job description is active for this drive."}
                </p>
              </div>

              {/* Rounds */}
              <div className="db-card db-card-sm">
                <div className="db-card-title">Evaluation Rounds</div>
                <div className="sd-timeline" style={{ marginTop: 10 }}>
                  {selected.rounds.map((round, i) => (
                    <div key={i} className="sd-timeline-item">
                      <div className="sd-timeline-left">
                        <div className="sd-timeline-dot" style={{ background: "rgba(37,99,235,0.1)", color: "var(--sd-blue)", fontSize: 11 }}>{i + 1}</div>
                        {i < selected.rounds.length - 1 && <div className="sd-timeline-line" />}
                      </div>
                      <div className="sd-timeline-content">
                        <div className="sd-timeline-title">{round}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="sd-drawer-footer">
              <button
                className="sd-btn sd-btn-primary"
                id="apply-from-drawer-btn"
                onClick={() => setShowApplyModal(true)}
              >
                <CheckCircle size={14} /> Apply Now
              </button>
              <button className="sd-btn sd-btn-secondary" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </>
      )}

      {/* Apply Modal */}
      {showApplyModal && selected && (
        <div className="sd-modal-overlay">
          <div className="sd-modal">
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(37,99,235,0.1)" }}>
                <CheckCircle size={20} color="var(--sd-blue)" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="sd-modal-title">Apply to {selected.title}</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p className="sd-modal-desc">
                You are applying to <strong>{selected.title}</strong> at <strong>{selected.company}</strong>. Your profile and selected resume document will be shared with the hiring team.
              </p>
              
              <div className="sd-form-group" style={{ marginBottom: 16 }}>
                <label className="sd-form-label">Select Resume Document <span style={{ color: "#dc2626" }}>*</span></label>
                {documents.length === 0 ? (
                  <div style={{ padding: 10, background: "rgba(220,38,38,0.06)", border: "1px solid rgba(220,38,38,0.15)", borderRadius: 8, fontSize: 12, color: "#dc2626" }}>
                    No documents found in your profile. Please upload your resume in the <Link to="/student/documents" style={{ fontWeight: 700, textDecoration: "underline", color: "#dc2626" }}>Documents section</Link> first.
                  </div>
                ) : (
                  <select
                    className="sd-select"
                    style={{ width: "100%", boxSizing: "border-box" }}
                    value={selectedResumeId}
                    onChange={e => setSelectedResumeId(e.target.value)}
                    id="apply-resume-select"
                  >
                    <option value="">-- Choose a resume --</option>
                    {documents.map(doc => (
                      <option key={doc.id} value={doc.id}>{doc.name} (uploaded: {doc.uploadedAt})</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="sd-form-group">
                <label className="sd-form-label">Cover note (optional)</label>
                <textarea
                  className="sd-textarea"
                  placeholder="Add a brief note to the recruiter..."
                  value={applyNote}
                  onChange={e => setApplyNote(e.target.value)}
                  id="apply-note-input"
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>
            <div className="sd-modal-footer">
              <button className="sd-btn sd-btn-secondary" onClick={() => { setShowApplyModal(false); setApplyNote(""); }}>Cancel</button>
              <button
                className="sd-btn sd-btn-primary"
                id="confirm-apply-btn"
                disabled={applying}
                onClick={handleApplySubmit}
              >
                {applying ? "Submitting..." : "Submit Application"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
