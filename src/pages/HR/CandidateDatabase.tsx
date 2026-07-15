import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import {
  Search, SlidersHorizontal, X, Users,
  MapPin, Briefcase, FileText, Clock, Mail, Phone, Eye
} from "lucide-react";
import "../../styles/hr.css";
import { apiClient } from "../../services/api.service";

type ExpFilter = "" | "0-2" | "2-5" | "5-10" | "10+";

interface Candidate {
  id: string;
  studentName: string;
  studentEmail: string;
  location: string;
  status: string;
  stageLabel: string;
  submittedDate: string;
  role: string;
  phone?: string;
  experience?: string;
  recruiterNotes?: { id: string; author: string; content: string; date: string }[];
}

export default function CandidateDatabase() {
  const [search, setSearch] = useState("");
  const [expFilter, setExpFilter] = useState<ExpFilter>("");
  const [statusFilter, setStatusFilter] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const drawerRef = useRef<HTMLDivElement>(null);

  const fetchCandidates = async () => {
    try {
      const response = await apiClient.get("/hr/candidates");
      if (response.data?.success) {
        setCandidates(response.data.data);
      }
    } catch (err) {
      console.error("Failed to load candidate database:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
    if (drawer && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  }, [drawer]);

  const STATUSES = ["All", "Applied", "Screened", "MCQ", "Coding", "Interview", "Offered", "Hired", "Rejected"];
  const EXP_OPTS: { val: ExpFilter; label: string }[] = [
    { val: "",     label: "Any Experience" },
    { val: "0-2",  label: "0–2 years"      },
    { val: "2-5",  label: "2–5 years"      },
    { val: "5-10", label: "5–10 years"     },
    { val: "10+",  label: "10+ years"      },
  ];

  const filtered = candidates.filter(c => {
    const matchesSearch = search === "" ||
      c.studentName.toLowerCase().includes(search.toLowerCase()) ||
      c.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
      c.role.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "" || c.status === statusFilter || c.stageLabel === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenProfile = (candidate: Candidate) => {
    setSelectedCandidate(candidate);
    setDrawer(true);
  };

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Candidate Database</h1>
          <p className="hr-page-sub">Search and manage all candidates across every recruitment drive.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="hr-filter-bar">
        <div className="hr-search-wrap" style={{ flex: 1, maxWidth: 360 }}>
          <Search size={14} className="hr-search-icon" />
          <input className="hr-input" style={{ paddingLeft: 36 }} placeholder="Search by name, email, or skill…" value={search} onChange={e => setSearch(e.target.value)} id="candidate-search" />
        </div>
        {search && <button className="hr-btn hr-btn-ghost hr-btn-sm" onClick={() => setSearch("")}><X size={13} /></button>}
        <select className="hr-select" value={expFilter} onChange={e => setExpFilter(e.target.value as ExpFilter)} id="exp-filter-select">
          {EXP_OPTS.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
        </select>
        <select className="hr-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} id="status-filter-select">
          {STATUSES.map(s => <option key={s} value={s === "All" ? "" : s.toLowerCase()}>{s}</option>)}
        </select>
      </div>

      {/* Database */}
      <div style={{ background: "#fff", border: "1px solid var(--hr-border)", borderRadius: 14, boxShadow: "var(--hr-shadow)", overflow: "hidden" }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--hr-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--hr-ink)" }}>Candidates Registered</span>
          <span style={{ fontSize: 12, color: "var(--hr-slate)" }}>{filtered.length} record(s)</span>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--hr-slate)" }}>Loading candidates...</div>
        ) : filtered.length === 0 ? (
          <div className="hr-empty">
            <div className="hr-empty-icon"><Users size={24} /></div>
            <p className="hr-empty-title">No candidates in database</p>
            <p className="hr-empty-desc">
              Candidates who apply to any of your recruitments will be automatically indexed here.
            </p>
          </div>
        ) : (
          <div className="hr-table-wrap">
            <table className="hr-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Email</th>
                  <th>Position applied</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td><strong>{c.studentName}</strong></td>
                    <td>{c.studentEmail}</td>
                    <td>{c.role}</td>
                    <td>
                      <span className={`hr-tag ${c.status === "rejected" ? "grey" : "blue"}`}>
                        {c.stageLabel || c.status}
                      </span>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        className="hr-btn hr-btn-secondary hr-btn-sm"
                        onClick={() => handleOpenProfile(c)}
                      >
                        <Eye size={12} style={{ marginRight: 4 }} /> View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Candidate Drawer */}
      {drawer && selectedCandidate && (
        <>
          <div className="hr-overlay" onClick={() => setDrawer(false)} />
          <div ref={drawerRef} className="hr-drawer">
            <div className="hr-drawer-header">
              <div className="hr-drawer-title">Candidate Profile</div>
              <button className="hr-drawer-close" onClick={() => setDrawer(false)}><X size={14} /></button>
            </div>
            <div className="hr-drawer-body">
              <div style={{ display: "flex", gap: 14, marginBottom: 20, padding: "14px 16px", background: "rgba(15,23,42,0.02)", borderRadius: 10, border: "1px solid var(--hr-border)" }}>
                <div className="hr-cand-avatar" style={{ width: 52, height: 52, fontSize: 20, borderRadius: 14, flexShrink: 0 }}>
                  {selectedCandidate.studentName.charAt(0)}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--hr-ink)" }}>{selectedCandidate.studentName}</div>
                  <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 3 }}>{selectedCandidate.studentEmail}</div>
                  <div style={{ marginTop: 8 }}>
                    <span className="hr-badge active">{selectedCandidate.stageLabel || selectedCandidate.status}</span>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="hr-card hr-card-sm" style={{ marginBottom: 14 }}>
                <div className="hr-card-title">Contact & Info</div>
                {[
                  { icon: Mail,     label: "Email",      val: selectedCandidate.studentEmail },
                  { icon: Phone,    label: "Phone",      val: selectedCandidate.phone || "Not provided" },
                  { icon: MapPin,   label: "Location",   val: selectedCandidate.location || "Remote" },
                  { icon: Briefcase,label: "Experience", val: selectedCandidate.experience || "Not disclosed" },
                ].map(r => (
                  <div className="hr-kv" key={r.label}>
                    <span className="hr-kv-k" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <r.icon size={11} /> {r.label}
                    </span>
                    <span className="hr-kv-v">{r.val}</span>
                  </div>
                ))}
              </div>

              {/* Application History */}
              <div className="hr-card hr-card-sm" style={{ marginBottom: 14 }}>
                <div className="hr-card-title">Application Details</div>
                <div style={{ padding: 10, background: "rgba(15,23,42,0.02)", borderRadius: 8 }}>
                  <div><strong>Job Applied:</strong> {selectedCandidate.role}</div>
                  <div style={{ marginTop: 4 }}><strong>Applied Date:</strong> {selectedCandidate.submittedDate}</div>
                </div>
              </div>

              {/* Notes */}
              <div className="hr-card hr-card-sm">
                <div className="hr-card-title font-bold">Feedback Notes ({selectedCandidate.recruiterNotes?.length || 0})</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 8 }}>
                  {selectedCandidate.recruiterNotes?.map((n: any) => (
                    <div key={n.id} style={{ background: "#ffffff", border: "1px solid var(--hr-border)", padding: 8, borderRadius: 8 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--hr-slate)" }}>
                        <span>{n.author}</span>
                        <span>{n.date}</span>
                      </div>
                      <p style={{ fontSize: 12, margin: "4px 0 0 0", fontStyle: "italic" }}>"{n.content}"</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
