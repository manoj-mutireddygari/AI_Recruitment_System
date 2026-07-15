import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import {
  Search, Filter, X, CheckCircle, XCircle, FileText,
  ChevronDown, Clock, Mail, Phone, Building2, AlertTriangle,
  MessageSquare, Download
} from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type TabKey = "pending" | "approved" | "rejected";

interface VerificationEntry {
  id: string;
  hrName: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  regNo: string;
  size: string;
  submittedAt: string;
  status: TabKey;
  documents: string[];
  notes?: string;
}

// Removed MOCK_ENTRIES seed

function DrawerTimeline({ status }: { status: TabKey }) {
  const steps =
    status === "approved"
      ? [
          { label: "HR Registration Submitted", time: "—", color: "rgba(37,99,235,0.1)", textColor: "#2563eb" },
          { label: "Documents Under Review",    time: "—", color: "rgba(217,119,6,0.1)",  textColor: "#d97706" },
          { label: "Verification Approved",     time: "—", color: "rgba(5,150,105,0.1)",  textColor: "#059669" },
        ]
      : status === "rejected"
      ? [
          { label: "HR Registration Submitted", time: "—", color: "rgba(37,99,235,0.1)", textColor: "#2563eb" },
          { label: "Documents Under Review",    time: "—", color: "rgba(217,119,6,0.1)",  textColor: "#d97706" },
          { label: "Verification Rejected",     time: "—", color: "rgba(220,38,38,0.1)",  textColor: "#dc2626" },
        ]
      : [
          { label: "HR Registration Submitted", time: "—", color: "rgba(37,99,235,0.1)", textColor: "#2563eb" },
          { label: "Under Admin Review",        time: "—", color: "rgba(217,119,6,0.1)",  textColor: "#d97706" },
        ];

  return (
    <div className="admin-timeline">
      {steps.map((s, i) => (
        <div key={i} className="admin-timeline-item">
          <div className="admin-timeline-left">
            <div className="admin-timeline-dot" style={{ background: s.color, color: s.textColor, fontSize: 11, fontWeight: 700 }}>
              {i + 1}
            </div>
            {i < steps.length - 1 && <div className="admin-timeline-line" />}
          </div>
          <div className="admin-timeline-content">
            <div className="admin-timeline-title">{s.label}</div>
            <div className="admin-timeline-time">{s.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HRVerification() {
  const [tab, setTab] = useState<TabKey>("pending");
  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [selected, setSelected] = useState<VerificationEntry | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: "power2.out" });
    }
  }, [selected]);

  const [entries, setEntries] = useState<VerificationEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHRs = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/hr");
      const mapped = response.data.data.map((h: any) => ({
        id: h.uid,
        hrName: h.displayName || "HR Representative",
        email: h.email,
        phone: h.phone || "—",
        company: h.company || "—",
        industry: h.industry || "Technology",
        regNo: h.regNo || "—",
        size: h.companySize || "—",
        submittedAt: h.createdAt ? new Date(h.createdAt._seconds ? h.createdAt._seconds * 1000 : h.createdAt).toLocaleString() : "—",
        status: h.status === "active" || h.status === "suspended" ? "approved" : h.status,
        documents: h.verificationDoc ? [h.verificationDoc] : ["verification_doc.pdf"],
        notes: h.notes || ""
      }));
      setEntries(mapped);
    } catch (err) {
      console.error("Failed to load HR registrations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHRs();
  }, []);

  const handleApprove = async () => {
    if (!selected) return;
    try {
      await apiClient.patch(`/admin/hr/${selected.id}/status`, { status: "active" });
      await fetchHRs();
      setShowApproveModal(false);
      setSelected(null);
    } catch (err) {
      console.error(err);
      alert("Failed to approve HR profile.");
    }
  };

  const handleReject = async () => {
    if (!selected) return;
    try {
      await apiClient.patch(`/admin/hr/${selected.id}/status`, { status: "rejected" });
      await fetchHRs();
      setShowRejectModal(false);
      setSelected(null);
      setRejectReason("");
    } catch (err) {
      console.error(err);
      alert("Failed to reject HR profile.");
    }
  };

  const filtered = entries.filter(e =>
    e.status === tab &&
    (search === "" || e.company.toLowerCase().includes(search.toLowerCase()) || e.hrName.toLowerCase().includes(search.toLowerCase())) &&
    (industryFilter === "" || e.industry === industryFilter)
  );

  const TABS: { key: TabKey; label: string }[] = [
    { key: "pending",  label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">HR Verification</h1>
          <p className="admin-page-subtitle">Review and manage HR registration requests from organizations.</p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="admin-tab-bar">
        {TABS.map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
            <span className="admin-tab-count">{entries.filter(e => e.status === t.key).length}</span>
          </button>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 340 }}>
          <Search size={14} className="admin-search-icon" />
          <input
            className="admin-input"
            placeholder="Search company or HR name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="hr-verification-search"
          />
        </div>
        <select className="admin-select" value={industryFilter} onChange={e => setIndustryFilter(e.target.value)} id="hr-industry-filter">
          <option value="">All Industries</option>
          <option value="Technology">Technology</option>
          <option value="Finance">Finance</option>
          <option value="Healthcare">Healthcare</option>
          <option value="E-commerce">E-commerce</option>
          <option value="Manufacturing">Manufacturing</option>
        </select>
        {(search || industryFilter) && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => { setSearch(""); setIndustryFilter(""); }}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><UserCheckIcon /></div>
            <p className="admin-empty-title">
              {tab === "pending" ? "No pending HR registrations" : tab === "approved" ? "No approved HRs yet" : "No rejected requests"}
            </p>
            <p className="admin-empty-desc">
              {tab === "pending"
                ? "When HR professionals register on Elevate, their verification requests will appear here for your review."
                : tab === "approved"
                ? "Approved HR accounts will be listed here after verification."
                : "Rejected registration requests will be tracked here for audit purposes."}
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-flex-col">
          {filtered.map(entry => (
            <div key={entry.id} className="admin-verification-card" onClick={() => setSelected(entry)}>
              <div className="admin-verification-avatar">
                {entry.company.charAt(0).toUpperCase()}
              </div>
              <div className="admin-verification-body">
                <div className="admin-verification-name">{entry.company}</div>
                <div className="admin-verification-meta">{entry.hrName} · {entry.email} · {entry.industry}</div>
                <div className="admin-verification-footer">
                  <span className={`status-badge ${entry.status}`}>{entry.status}</span>
                  <span style={{ fontSize: 11, color: "var(--admin-slate)" }}>Reg: {entry.regNo}</span>
                  <span style={{ fontSize: 11, color: "var(--admin-slate)" }}>
                    <Clock size={10} style={{ display: "inline", marginRight: 3 }} />
                    {entry.submittedAt}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Side Drawer */}
      {selected && (
        <>
          <div className="admin-drawer-overlay" onClick={() => setSelected(null)} />
          <div ref={drawerRef} className="admin-drawer">
            <div className="admin-drawer-header">
              <div className="admin-drawer-title">{selected.company} — HR Verification</div>
              <button className="admin-drawer-close" onClick={() => setSelected(null)} id="close-hr-drawer-btn">
                <X size={14} />
              </button>
            </div>
            <div className="admin-drawer-body">
              {/* Status */}
              <div style={{ marginBottom: 20 }}>
                <span className={`status-badge ${selected.status}`} style={{ fontSize: 12, padding: "4px 12px" }}>
                  {selected.status.charAt(0).toUpperCase() + selected.status.slice(1)}
                </span>
              </div>

              {/* Key Info */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 20 }}>
                <div className="admin-card-title">Company Information</div>
                {[
                  { k: "Company",         v: selected.company },
                  { k: "Industry",        v: selected.industry },
                  { k: "Registration No", v: selected.regNo },
                  { k: "Size",            v: selected.size },
                  { k: "HR Name",         v: selected.hrName },
                  { k: "Email",           v: selected.email },
                  { k: "Phone",           v: selected.phone },
                  { k: "Submitted",       v: selected.submittedAt },
                ].map(r => (
                  <div className="admin-kv-row" key={r.k}>
                    <span className="admin-kv-key">{r.k}</span>
                    <span className="admin-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Documents */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 20 }}>
                <div className="admin-card-title">Verification Documents</div>
                {selected.documents.length === 0 ? (
                  <p style={{ fontSize: 12, color: "var(--admin-slate)" }}>No documents uploaded.</p>
                ) : (
                  selected.documents.map(doc => (
                    <div key={doc} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 0", borderBottom: "1px solid var(--admin-border)" }}>
                      <FileText size={14} color="var(--admin-blue)" />
                      <span style={{ flex: 1, fontSize: 13 }}>{doc}</span>
                      <button className="admin-btn admin-btn-ghost admin-btn-sm"><Download size={12} /></button>
                    </div>
                  ))
                )}
              </div>

              {/* Admin Notes */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 20 }}>
                <div className="admin-card-title">Admin Notes</div>
                <textarea
                  className="admin-textarea"
                  placeholder="Add internal notes about this HR registration..."
                  value={adminNotes}
                  onChange={e => setAdminNotes(e.target.value)}
                  id="hr-admin-notes"
                />
              </div>

              {/* Timeline */}
              <div className="admin-card admin-card-sm">
                <div className="admin-card-title">Verification History</div>
                <DrawerTimeline status={selected.status} />
              </div>
            </div>

            {/* Actions */}
            {selected.status === "pending" && (
              <div className="admin-drawer-footer">
                <button className="admin-btn admin-btn-success" id="approve-hr-btn" onClick={() => setShowApproveModal(true)}>
                  <CheckCircle size={14} /> Approve
                </button>
                <button className="admin-btn admin-btn-danger" id="reject-hr-btn" onClick={() => setShowRejectModal(true)}>
                  <XCircle size={14} /> Reject
                </button>
                <button className="admin-btn admin-btn-secondary" id="request-docs-btn">
                  <FileText size={14} /> Request Docs
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div>
                <div className="admin-modal-icon" style={{ background: "rgba(5,150,105,0.1)" }}>
                  <CheckCircle size={20} color="#059669" />
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <div className="admin-modal-title">Approve HR Registration</div>
              </div>
            </div>
            <div className="admin-modal-body">
              <p className="admin-modal-desc">
                You are about to approve the HR registration for <strong>{selected?.company}</strong>. This will grant them access to post jobs and manage assessments on the platform.
              </p>
              <div className="admin-form-group">
                <label className="admin-form-label">Approval note (optional)</label>
                <textarea className="admin-textarea" placeholder="Add a note..." id="approve-note" style={{ minHeight: 64 }} />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => setShowApproveModal(false)}>Cancel</button>
              <button className="admin-btn admin-btn-success" id="confirm-approve-btn" onClick={handleApprove}>
                Confirm Approval
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div className="admin-modal-icon" style={{ background: "rgba(220,38,38,0.08)" }}>
                <XCircle size={20} color="#dc2626" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="admin-modal-title">Reject HR Registration</div>
              </div>
            </div>
            <div className="admin-modal-body">
              <p className="admin-modal-desc">
                You are about to reject the HR registration for <strong>{selected?.company}</strong>. Please provide a reason that will be communicated to the applicant.
              </p>
              <div className="admin-form-group">
                <label className="admin-form-label">Reason for rejection *</label>
                <textarea
                  className="admin-textarea"
                  placeholder="e.g. Incomplete documents, Unverifiable registration number..."
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  id="reject-reason-input"
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => setShowRejectModal(false)}>Cancel</button>
              <button
                className="admin-btn admin-btn-danger"
                id="confirm-reject-btn"
                disabled={!rejectReason.trim()}
                onClick={handleReject}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline fallback icon
function UserCheckIcon() {
  return <CheckCircle size={22} />;
}
