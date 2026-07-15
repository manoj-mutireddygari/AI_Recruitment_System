import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import {
  MailOpen, CheckCircle, XCircle, X, Clock, Building2,
  User, Calendar, MapPin, ChevronRight
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

type InviteStatus = "pending" | "accepted" | "declined";

interface Invitation {
  id: string;
  company: string;
  industry: string;
  role: string;
  location: string;
  recruiterName: string;
  recruiterTitle: string;
  message: string;
  sentAt: string;
  expiresAt: string;
  status: InviteStatus;
  rounds?: string[];
  salary?: string;
}

type TabKey = "pending" | "accepted" | "declined";

export default function Invitations() {
  const [tab, setTab] = useState<TabKey>("pending");
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [selected, setSelected] = useState<Invitation | null>(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const fetchInvitations = async () => {
    try {
      const response = await apiClient.get("/student/invitations");
      if (response.data?.success) {
        const list = response.data.data.map((inv: any) => ({
          id: inv.id,
          company: inv.company || "Company",
          industry: inv.industry || "Technology",
          role: inv.role,
          location: inv.location || "Remote",
          recruiterName: inv.recruiterName || "Recruiter",
          recruiterTitle: inv.recruiterTitle || "Talent Acquisition",
          message: inv.message || `We reviewed your profile and want to invite you to apply for the ${inv.role} role at ${inv.company}.`,
          sentAt: inv.sentAt || "Recently",
          expiresAt: inv.expiresAt || "Never",
          status: inv.status || "pending",
          rounds: inv.rounds || [],
          salary: inv.salary || "Not Specified"
        }));
        setInvitations(list);
      }
    } catch (err) {
      console.error("Failed to load invitations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvitations();
  }, []);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  }, [selected]);

  const handleRespond = async (status: "accepted" | "declined") => {
    if (!selected) return;
    setProcessing(true);
    try {
      await apiClient.patch(`/student/invitations/${selected.id}`, {
        status,
        reason: declineReason
      });
      alert(`Invitation ${status} successfully!`);
      setShowAcceptModal(false);
      setShowDeclineModal(false);
      setSelected(null);
      setDeclineReason("");
      fetchInvitations();
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to process invitation");
    } finally {
      setProcessing(false);
    }
  };

  const filtered = invitations.filter(i => i.status === tab);
  const pendingCount = invitations.filter(i => i.status === "pending").length;

  const TABS: { key: TabKey; label: string }[] = [
    { key: "pending",  label: "Pending" },
    { key: "accepted", label: "Accepted" },
    { key: "declined", label: "Declined" },
  ];

  return (
    <div className="sd-page">
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Invitations</h1>
          <p className="sd-page-subtitle">Recruitment invitations from HR professionals and verified companies.</p>
        </div>
        {pendingCount > 0 && (
          <div style={{ padding: "8px 14px", background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 8, fontSize: 12, color: "#7c3aed", fontWeight: 600 }}>
            {pendingCount} invite{pendingCount > 1 ? "s" : ""} awaiting response
          </div>
        )}
      </div>

      {/* Tab Bar */}
      <div className="sd-tab-bar">
        {TABS.map(t => {
          const count = invitations.filter(i => i.status === t.key).length;
          return (
            <button key={t.key} className={`sd-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
              {t.label}
              {count > 0 && <span className="sd-tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* List */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--sd-slate)" }}>Loading invitations...</div>
      ) : filtered.length === 0 ? (
        <div className="db-card">
          <div className="sd-empty-state">
            <div className="sd-empty-icon">
              <MailOpen size={22} />
            </div>
            <p className="sd-empty-title">
              {tab === "pending"
                ? "No pending invitations"
                : tab === "accepted"
                ? "No accepted invitations yet"
                : "No declined invitations"}
            </p>
            <p className="sd-empty-desc">
              {tab === "pending"
                ? "When HR professionals from verified organizations invite you to apply for their roles, those invitations will appear here. Accept to enter their recruitment pipeline."
                : tab === "accepted"
                ? "Invitations you have accepted will be listed here. Check Recruitments to track your pipeline progress."
                : "Invitations you have declined will be kept here for reference."}
            </p>
          </div>
        </div>
      ) : (
        <div className="sd-flex-col" style={{ gap: 14 }}>
          {filtered.map(invite => (
            <div
              key={invite.id}
              className={`sd-invite-card ${invite.status === "pending" ? "new-invite" : ""}`}
              onClick={() => setSelected(invite)}
            >
              {/* Header */}
              <div className="sd-invite-header">
                <div className="sd-invite-avatar">{invite.company.charAt(0)}</div>
                <div style={{ flex: 1 }}>
                  <div className="sd-invite-role">{invite.role}</div>
                  <div className="sd-invite-company">{invite.company} · {invite.industry}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
                    <span className={`sd-badge ${invite.status === "pending" ? "new" : invite.status}`}>
                      {invite.status}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--sd-slate)", display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={10} />{invite.location}
                    </span>
                  </div>
                </div>
                {invite.status === "pending" && (
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--sd-blue)", flexShrink: 0, marginTop: 4 }} />
                )}
              </div>

              {/* Recruiter */}
              <div style={{ fontSize: 12, color: "var(--sd-slate)", display: "flex", alignItems: "center", gap: 6 }}>
                <User size={11} />
                From: <strong style={{ color: "var(--sd-ink)", fontWeight: 600 }}>{invite.recruiterName}</strong> · {invite.recruiterTitle}
              </div>

              {/* Message Preview */}
              <div className="sd-invite-message">
                "{invite.message.length > 140 ? invite.message.slice(0, 140) + "..." : invite.message}"
              </div>

              {/* Footer */}
              <div className="sd-invite-footer">
                <div className="sd-flex-row" style={{ gap: 14 }}>
                  <span className="sd-invite-meta">
                    <Calendar size={10} style={{ display: "inline", marginRight: 3 }} />
                    Sent: {invite.sentAt}
                  </span>
                  <span className="sd-invite-meta" style={{ color: invite.status === "pending" ? "#d97706" : "var(--sd-slate)" }}>
                    <Clock size={10} style={{ display: "inline", marginRight: 3 }} />
                    {invite.status === "pending" ? `Expires: ${invite.expiresAt}` : `Processed`}
                  </span>
                </div>
                <button className="sd-btn sd-btn-secondary sd-btn-sm" style={{ gap: 4 }}>
                  Details <ChevronRight size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Drawer Details */}
      {selected && (
        <>
          <div className="sd-drawer-overlay" onClick={() => setSelected(null)} />
          <div ref={drawerRef} className="sd-drawer">
            <div className="sd-drawer-header">
              <div className="sd-drawer-title">Invitation Details</div>
              <button className="sd-drawer-close" onClick={() => setSelected(null)} id="close-drawer-btn"><X size={14} /></button>
            </div>
            <div className="sd-drawer-body">
              {/* Recruiter Identity Card */}
              <div className="db-card db-card-sm" style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20 }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(124,58,237,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#7c3aed" }}>
                  {selected.recruiterName.split(" ").map(w => w[0]).join("")}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sd-ink)" }}>{selected.recruiterName}</div>
                  <div style={{ fontSize: 12, color: "var(--sd-slate)" }}>{selected.recruiterTitle} at {selected.company}</div>
                </div>
              </div>

              {/* Message Card */}
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div className="db-card-title">Invitation Message</div>
                <p style={{ fontSize: 13, color: "var(--sd-ink-muted)", lineHeight: 1.6, fontStyle: "italic", whiteSpace: "pre-line" }}>
                  "{selected.message}"
                </p>
              </div>

              {/* Job Details Card */}
              <div className="db-card db-card-sm" style={{ marginBottom: 18 }}>
                <div className="db-card-title">Role Profile Details</div>
                {[
                  { k: "Position Title",   v: selected.role },
                  { k: "Company Name",     v: selected.company },
                  { k: "Industry Verticals",v: selected.industry },
                  { k: "Job Location",     v: selected.location },
                  { k: "Salary Package",   v: selected.salary || "Not Disclosed" },
                  { k: "Response Deadline",v: selected.expiresAt },
                ].map(r => (
                  <div className="sd-kv-row" key={r.k}>
                    <span className="sd-kv-key">{r.k}</span>
                    <span className="sd-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Rounds Card */}
              {selected.rounds && selected.rounds.length > 0 && (
                <div className="db-card db-card-sm">
                  <div className="db-card-title">Hiring Pipeline Stages</div>
                  <div className="sd-timeline" style={{ marginTop: 10 }}>
                    {selected.rounds.map((round, idx) => (
                      <div key={idx} className="sd-timeline-item">
                        <div className="sd-timeline-left">
                          <div className="sd-timeline-dot" style={{ background: "rgba(37,99,235,0.08)", color: "var(--sd-blue)", fontSize: 11 }}>{idx + 1}</div>
                          {idx < (selected.rounds?.length || 0) - 1 && <div className="sd-timeline-line" />}
                        </div>
                        <div className="sd-timeline-content">
                          <div className="sd-timeline-title">{round}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {selected.status === "pending" && (
              <div className="sd-drawer-footer" style={{ gap: 10 }}>
                <button
                  className="sd-btn sd-btn-primary"
                  style={{ flex: 1 }}
                  id="accept-invite-btn"
                  onClick={() => setShowAcceptModal(true)}
                >
                  <CheckCircle size={14} /> Accept Invite
                </button>
                <button
                  className="sd-btn sd-btn-danger"
                  style={{ flex: 1 }}
                  id="decline-invite-btn"
                  onClick={() => setShowDeclineModal(true)}
                >
                  <XCircle size={14} /> Decline
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* Accept Confirmation Modal */}
      {showAcceptModal && selected && (
        <div className="sd-modal-overlay">
          <div className="sd-modal">
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(37,99,235,0.1)", color: "var(--sd-blue)" }}>
                <CheckCircle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="sd-modal-title">Accept Invitation?</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p className="sd-modal-desc">
                By accepting this invitation, you will automatically apply to the <strong>{selected.role}</strong> position at <strong>{selected.company}</strong>. Your profile will be added to their candidate pipeline immediately.
              </p>
            </div>
            <div className="sd-modal-footer">
              <button className="sd-btn sd-btn-secondary" onClick={() => setShowAcceptModal(false)}>Cancel</button>
              <button
                className="sd-btn sd-btn-primary"
                id="confirm-accept-invite-btn"
                disabled={processing}
                onClick={() => handleRespond("accepted")}
              >
                {processing ? "Accepting..." : "Accept & Apply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Confirmation Modal */}
      {showDeclineModal && selected && (
        <div className="sd-modal-overlay">
          <div className="sd-modal">
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(239,68,68,0.1)", color: "var(--sd-red)" }}>
                <XCircle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div className="sd-modal-title">Decline Invitation?</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p className="sd-modal-desc" style={{ marginBottom: 14 }}>
                Let <strong>{selected.recruiterName}</strong> know why you're declining this invitation (optional).
              </p>
              <div className="sd-form-group">
                <label className="sd-form-label">Decline Reason</label>
                <textarea
                  className="sd-textarea"
                  placeholder="e.g. Salary misalignment, location requirements, not interested in role..."
                  value={declineReason}
                  onChange={e => setDeclineReason(e.target.value)}
                  id="decline-reason-input"
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>
            <div className="sd-modal-footer">
              <button className="sd-btn sd-btn-secondary" onClick={() => { setShowDeclineModal(false); setDeclineReason(""); }}>Cancel</button>
              <button
                className="sd-btn sd-btn-danger"
                id="confirm-decline-invite-btn"
                disabled={processing}
                onClick={() => handleRespond("declined")}
              >
                {processing ? "Declining..." : "Confirm Decline"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
