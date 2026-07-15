import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Search, X, Briefcase, Users, Clock, CheckCircle, PauseCircle, Archive } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type JobStatus = "open" | "paused" | "closed" | "draft" | "archived" | "suspended";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  postedAt: string;
  applicants: number;
  status: JobStatus;
  rounds: string[];
  deadline: string;
}

// Seeds removed - backend will populate

const STATUS_TABS: { key: "all" | JobStatus; label: string }[] = [
  { key: "all",      label: "All" },
  { key: "open",     label: "Open" },
  { key: "paused",   label: "Paused" },
  { key: "closed",   label: "Closed" },
  { key: "draft",    label: "Draft" },
  { key: "archived", label: "Archived" },
];

export default function JobMonitoring() {
  const [tab, setTab] = useState<"all" | JobStatus>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Job | null>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
    }
  }, [selected]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/jobs");
      const mapped = response.data.data.map((j: any) => ({
        id: j.id,
        title: j.title || "Job Posting",
        company: j.companyName || j.company || "—",
        location: j.location || "Remote",
        postedAt: j.createdAt ? new Date(j.createdAt._seconds ? j.createdAt._seconds * 1000 : j.createdAt).toLocaleDateString() : "—",
        applicants: j.applicantsCount || 0,
        status: (j.status === "suspended" ? "paused" : j.status) as JobStatus,
        rounds: j.rounds || ["Resume Screening", "Assessment", "Interview"],
        deadline: j.deadline ? new Date(j.deadline).toLocaleDateString() : "—",
      }));
      setJobs(mapped);
    } catch (err) {
      console.error("Failed to load jobs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const filtered = jobs.filter(j =>
    (tab === "all" || j.status === tab) &&
    (search === "" || j.title.toLowerCase().includes(search.toLowerCase()) || j.company.toLowerCase().includes(search.toLowerCase()))
  );

  const statusIcon = (s: JobStatus) => {
    if (s === "open") return <CheckCircle size={13} color="#059669" />;
    if (s === "paused") return <PauseCircle size={13} color="#d97706" />;
    if (s === "archived") return <Archive size={13} color="#94a3b8" />;
    return <Clock size={13} color="#94a3b8" />;
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Job Monitoring</h1>
          <p className="admin-page-subtitle">Global view of all job postings across organizations on the platform.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tab-bar">
        {STATUS_TABS.map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 320 }}>
          <Search size={14} className="admin-search-icon" />
          <input className="admin-input" placeholder="Search jobs or companies..." value={search} onChange={e => setSearch(e.target.value)} id="jobs-search" />
        </div>
        {search && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => setSearch("")}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><Briefcase size={22} /></div>
            <p className="admin-empty-title">No jobs posted on the platform yet</p>
            <p className="admin-empty-desc">
              Once HR professionals from verified organizations begin posting jobs, all listings will appear here for global monitoring and management.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Location</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Posted</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(job => (
                <tr key={job.id} onClick={() => setSelected(job)}>
                  <td style={{ fontWeight: 600 }}>{job.title}</td>
                  <td className="muted">{job.company}</td>
                  <td className="muted">{job.location}</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Users size={12} color="var(--admin-slate)" />
                      {job.applicants}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      {statusIcon(job.status)}
                      <span className={`status-badge ${job.status}`}>{job.status}</span>
                    </div>
                  </td>
                  <td className="muted">{job.postedAt}</td>
                  <td className="muted">{job.deadline}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Drawer */}
      {selected && (
        <>
          <div className="admin-drawer-overlay" onClick={() => setSelected(null)} />
          <div ref={drawerRef} className="admin-drawer">
            <div className="admin-drawer-header">
              <div className="admin-drawer-title">{selected.title}</div>
              <button className="admin-drawer-close" onClick={() => setSelected(null)} id="close-job-drawer-btn"><X size={14} /></button>
            </div>
            <div className="admin-drawer-body">
              <div style={{ marginBottom: 16 }}>
                <span className={`status-badge ${selected.status}`} style={{ fontSize: 12, padding: "4px 12px" }}>
                  {selected.status}
                </span>
              </div>

              <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                <div className="admin-card-title">Job Information</div>
                {[
                  { k: "Company",    v: selected.company },
                  { k: "Location",   v: selected.location },
                  { k: "Posted",     v: selected.postedAt },
                  { k: "Deadline",   v: selected.deadline },
                  { k: "Applicants", v: String(selected.applicants) },
                ].map(r => (
                  <div className="admin-kv-row" key={r.k}>
                    <span className="admin-kv-key">{r.k}</span>
                    <span className="admin-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Rounds */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                <div className="admin-card-title">Evaluation Rounds</div>
                {selected.rounds.length === 0 ? (
                  <p style={{ fontSize: 12, color: "var(--admin-slate)" }}>No rounds configured.</p>
                ) : (
                  <div className="admin-timeline">
                    {selected.rounds.map((round, i) => (
                      <div key={i} className="admin-timeline-item">
                        <div className="admin-timeline-left">
                          <div className="admin-timeline-dot" style={{ background: "rgba(37,99,235,0.1)", color: "var(--admin-blue)", fontSize: 10, fontWeight: 700 }}>
                            {i + 1}
                          </div>
                          {i < selected.rounds.length - 1 && <div className="admin-timeline-line" />}
                        </div>
                        <div className="admin-timeline-content">
                          <div className="admin-timeline-title">{round}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Applicant Pipeline */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                <div className="admin-card-title">Applicant Pipeline</div>
                <div className="admin-empty-state" style={{ padding: "20px 0" }}>
                  <p style={{ fontSize: 12, color: "var(--admin-slate)" }}>
                    {selected.applicants} candidate application(s) logged for this position.
                  </p>
                </div>
              </div>
            </div>

            <div className="admin-drawer-footer">
              {selected.status === "open" ? (
                <button
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  id="suspend-job-btn"
                  onClick={async () => {
                    try {
                      await apiClient.patch(`/admin/jobs/${selected.id}/status`, { status: "suspended" });
                      await fetchJobs();
                      setSelected(null);
                    } catch (err) {
                      console.error(err);
                      alert("Failed to suspend job recruitment.");
                    }
                  }}
                >
                  <PauseCircle size={13} /> Suspend / Pause
                </button>
              ) : selected.status === "paused" || selected.status === "suspended" || selected.status === "closed" ? (
                <button
                  className="admin-btn admin-btn-success admin-btn-sm"
                  id="activate-job-btn"
                  onClick={async () => {
                    try {
                      await apiClient.patch(`/admin/jobs/${selected.id}/status`, { status: "active" });
                      await fetchJobs();
                      setSelected(null);
                    } catch (err) {
                      console.error(err);
                      alert("Failed to reactivate job recruitment.");
                    }
                  }}
                >
                  <CheckCircle size={13} /> Reactivate
                </button>
              ) : null}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
