import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search, Plus, Briefcase, MapPin, Clock, Users, X, SlidersHorizontal
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

type RTab = "active" | "draft" | "closed";

interface RecruitmentItem {
  id: string;
  title: string;
  department: string;
  location: string;
  empType: string;
  status: string;
  applicants: number;
  deadline: string;
}

export default function Recruitments() {
  const [tab, setTab] = useState<RTab>("active");
  const [search, setSearch] = useState("");
  const [recruitments, setRecruitments] = useState<RecruitmentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecruitments = async () => {
    try {
      const response = await apiClient.get("/hr/recruitments");
      if (response.data?.success) {
        setRecruitments(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load recruitments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecruitments();
  }, []);

  const TABS: { key: RTab; label: string }[] = [
    { key: "active", label: "Active" },
    { key: "draft",  label: "Draft"  },
    { key: "closed", label: "Closed" },
  ];

  const filtered = recruitments.filter(r => {
    const matchesTab = tab === "active" ? (r.status === "active" || r.status === "paused") : (r.status === tab);
    const matchesSearch = search === "" ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.department.toLowerCase().includes(search.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Recruitments</h1>
          <p className="hr-page-sub">Manage all your hiring drives. Open any recruitment to access its full workspace.</p>
        </div>
        <Link to="/hr/create-recruitment" className="hr-btn hr-btn-primary" id="create-recruitment-btn">
          <Plus size={14} /> New Recruitment
        </Link>
      </div>

      {/* Filter row */}
      <div className="hr-filter-bar">
        <div className="hr-tab-bar" style={{ marginBottom: 0 }}>
          {TABS.map(t => (
            <button key={t.key} className={`hr-tab ${tab === t.key ? "active" : ""}`} onClick={() => setTab(t.key)} id={`recruit-tab-${t.key}`}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="hr-search-wrap" style={{ maxWidth: 280 }}>
          <Search size={14} className="hr-search-icon" />
          <input className="hr-input" style={{ paddingLeft: 36 }} placeholder="Search recruitments…" value={search} onChange={e => setSearch(e.target.value)} id="recruitments-search" />
        </div>
        {search && <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setSearch("")}><X size={13} /></button>}
        <button className="hr-btn hr-btn-secondary hr-btn-sm" id="filter-recruitments-btn"><SlidersHorizontal size={13} /> Filters</button>
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--hr-slate)" }}>Loading recruitments...</div>
      ) : filtered.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid var(--hr-border)", borderRadius: 14, boxShadow: "var(--hr-shadow)" }}>
          <div className="hr-empty">
            <div className="hr-empty-icon">
              <Briefcase size={24} />
            </div>
            <p className="hr-empty-title">
              {tab === "active" ? "No active recruitments" :
               tab === "draft"  ? "No draft recruitments" :
               "No closed recruitments"}
            </p>
            <p className="hr-empty-desc">
              {tab === "active"
                ? "Create and publish your first recruitment drive. Each recruitment opens its own full workspace for managing applications, assessments, interviews, and offers."
                : tab === "draft"
                ? "Saved drafts from partially completed recruitment creation will appear here."
                : "Archived and completed recruitment drives will appear here for reference."}
            </p>
            {tab === "active" && (
              <Link to="/hr/create-recruitment" className="hr-btn hr-btn-primary" style={{ marginTop: 16 }} id="empty-create-recruitment-btn">
                <Plus size={14} /> Create First Recruitment
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="hr-grid-auto" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 20 }}>
          {filtered.map(r => (
            <Link key={r.id} to={`/hr/recruitments/${r.id}`} style={{ textDecoration: "none" }}>
              <div className="hr-card" style={{ cursor: "pointer", transition: "transform 0.2s, box-shadow 0.2s" }} onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; }} onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-ink)", margin: 0 }}>{r.title}</h3>
                    <p style={{ fontSize: 12, color: "var(--hr-slate)", margin: "4px 0 12px 0" }}>{r.department} · {r.location}</p>
                  </div>
                  <span className={`hr-tag ${r.status === "active" ? "blue" : "grey"}`} style={{ textTransform: "capitalize" }}>{r.status}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, borderTop: "1px solid var(--hr-border)", paddingTop: 12, marginTop: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--hr-slate)" }}>
                    <Users size={14} />
                    <strong>{r.applicants || 0}</strong> applicants
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--hr-slate)", marginLeft: "auto" }}>
                    <Clock size={14} />
                    Deadline: {r.deadline}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* How It Works — shown only in empty state */}
      {filtered.length === 0 && (
        <div className="hr-card" style={{ marginTop: 24 }}>
          <div className="hr-card-title">How Recruitment Workspaces Work</div>
          <div className="hr-grid-3" style={{ gap: 16, marginTop: 8 }}>
            {[
              { step: "1", title: "Create",    desc: "Define the job, set visibility mode (public, code, or email invitation), and configure access." },
              { step: "2", title: "Receive",   desc: "Applications flow in. Screen resumes, run AI-powered MCQ and coding assessments." },
              { step: "3", title: "Interview", desc: "Conduct AI-assisted interviews with evaluation forms, scoring, and recommendations." },
              { step: "4", title: "Hire",      desc: "Generate and send offer letters. Track acceptance and close the recruitment." },
            ].map(item => (
              <div key={item.step} style={{ padding: "16px", borderRadius: 10, background: "rgba(15,23,42,0.02)", border: "1px solid var(--hr-border)" }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(37,99,235,0.1)", color: "var(--hr-blue)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, marginBottom: 10 }}>
                  {item.step}
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)", marginBottom: 4 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: "var(--hr-slate)", lineHeight: 1.6 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
