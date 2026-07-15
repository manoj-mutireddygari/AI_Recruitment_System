/**
 * OfferLetter – Student Offer Letter View
 *
 * Displays all offer letters from companies.
 * Student can accept or decline with confirmation.
 */

import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Gift, CheckCircle2, XCircle, Clock, Calendar, Building2, IndianRupee,
  ThumbsUp, ThumbsDown, AlertTriangle, Info, Printer
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface Offer {
  id: string;
  role: string;
  companyName: string;
  salary: string;
  startDate: string;
  benefits: string[];
  subject: string;
  body: string;
  status: string;  // sent | accepted | declined | expired
  sentAt: string;
  expiresAt: string | null;
}

export default function OfferLetter() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [showDeclineModal, setShowDeclineModal] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await apiClient.get("/student/offers");
        if (res.data?.success) setOffers(res.data.data || []);
      } catch (err) {
        console.error("Failed to load offers:", err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleRespond = async (offerId: string, response: "accepted" | "declined", reason?: string) => {
    setResponding(offerId);
    try {
      await apiClient.patch(`/student/offers/${offerId}/respond`, { response, reason });
      setOffers(p => p.map(o => o.id === offerId ? { ...o, status: response } : o));
      setShowDeclineModal(null);
      setDeclineReason("");
    } catch (err: any) {
      alert(err.response?.data?.error?.message || "Failed to submit response");
    } finally {
      setResponding(null);
    }
  };

  const handlePrint = (offer: Offer) => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html><head><title>${offer.subject}</title>
        <style>body { font-family: 'Times New Roman', serif; padding: 40px; line-height: 1.6; } h1 { font-size: 18px; }</style>
        </head><body>
        <h1>${offer.subject}</h1>
        <pre style="font-family: inherit; white-space: pre-wrap;">${offer.body}</pre>
        </body></html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="auth-loading-spinner" />
      </div>
    );
  }

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Offer Letters</h1>
          <p className="sd-page-subtitle">Review and respond to employment offers</p>
        </div>
      </div>

      {offers.length === 0 ? (
        <div className="db-card" style={{ padding: "48px 20px" }}>
          <div className="sd-empty-state">
            <div className="sd-empty-icon" style={{ background: "rgba(16,185,129,0.08)", color: "var(--sd-green)" }}>
              <Gift size={24} />
            </div>
            <p className="sd-empty-title">No Offer Letters Yet</p>
            <p className="sd-empty-desc">
              Offer letters will appear here once a company sends you one after successfully completing all assessment rounds.
            </p>
            <Link to="/student/applications" className="sd-btn sd-btn-primary" style={{ textDecoration: "none", marginTop: 12 }}>
              View Applications
            </Link>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 24 }}>
          {offers.map(offer => {
            const isExpired = offer.expiresAt && new Date() > new Date(offer.expiresAt) && offer.status === "sent";
            const isPending = offer.status === "sent" && !isExpired;

            return (
              <div key={offer.id} className="db-card" style={{ padding: 0, overflow: "hidden" }}>
                {/* Header */}
                <div style={{ padding: "18px 20px", borderBottom: "1px solid var(--sd-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(16,185,129,0.08)", color: "var(--sd-green)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Gift size={18} />
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "var(--sd-ink)" }}>{offer.subject}</div>
                      <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>{offer.companyName} · {offer.role}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span className={`sd-badge ${offer.status === "accepted" ? "active" : offer.status === "declined" ? "inactive" : isExpired ? "inactive" : "info"}`}>
                      {isExpired ? "Expired" : offer.status}
                    </span>
                    <button
                      onClick={() => handlePrint(offer)}
                      className="sd-btn sd-btn-secondary sd-btn-sm"
                      style={{ padding: 6, minWidth: "auto" }}
                      title="Print offer letter"
                    >
                      <Printer size={13} />
                    </button>
                  </div>
                </div>

                {/* Offer details */}
                <div style={{ padding: "16px 20px", display: "flex", gap: 24, borderBottom: "1px solid var(--sd-border)", flexWrap: "wrap", background: "rgba(15,23,42,0.01)" }}>
                  {[
                    { icon: IndianRupee, label: "Compensation", value: offer.salary || "As discussed" },
                    { icon: Calendar, label: "Start Date", value: offer.startDate || "To be confirmed" },
                    { icon: Clock, label: "Offer Sent", value: offer.sentAt ? new Date(offer.sentAt).toLocaleDateString() : "" },
                    { icon: AlertTriangle, label: "Expires", value: offer.expiresAt ? new Date(offer.expiresAt).toLocaleDateString() : "No expiry" },
                  ].map((d, i) => {
                    const Icon = d.icon;
                    return (
                      <div key={i} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <Icon size={14} color="var(--sd-slate)" />
                        <div>
                          <div style={{ fontSize: 10, fontWeight: 700, color: "var(--sd-slate)", textTransform: "uppercase" }}>{d.label}</div>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sd-ink)" }}>{d.value}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Letter body */}
                <div style={{ padding: "24px", maxHeight: 320, overflowY: "auto", borderBottom: "1px solid var(--sd-border)" }}>
                  <pre style={{
                    fontFamily: "'Times New Roman', Georgia, serif",
                    fontSize: 14,
                    lineHeight: 1.8,
                    whiteSpace: "pre-wrap",
                    color: "var(--sd-ink)",
                    margin: 0,
                  }}>
                    {offer.body}
                  </pre>
                </div>

                {/* Benefits */}
                {offer.benefits && offer.benefits.length > 0 && (
                  <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--sd-border)", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: "var(--sd-slate)" }}>BENEFITS:</span>
                    {offer.benefits.map(b => (
                      <span key={b} className="sd-badge info" style={{ background: "rgba(37,99,235,0.06)", color: "var(--sd-blue)", fontSize: 11 }}>{b}</span>
                    ))}
                  </div>
                )}

                {/* Action buttons */}
                {isPending && (
                  <div style={{ padding: "16px 20px", display: "flex", gap: 10, alignItems: "center", background: "rgba(15,23,42,0.01)" }}>
                    <button
                      className="sd-btn sd-btn-primary sd-btn-sm"
                      style={{ background: "#16a34a", borderColor: "#16a34a", gap: 6 }}
                      disabled={responding === offer.id}
                      onClick={() => {
                        if (confirm(`Accept the offer from ${offer.companyName} for the ${offer.role} role?`)) {
                          handleRespond(offer.id, "accepted");
                        }
                      }}
                    >
                      <ThumbsUp size={13} /> {responding === offer.id ? "Responding..." : "Accept Offer"}
                    </button>
                    <button
                      className="sd-btn sd-btn-secondary sd-btn-sm"
                      style={{ color: "#dc2626", borderColor: "rgba(220,38,38,0.2)", background: "rgba(220,38,38,0.04)", gap: 6 }}
                      disabled={responding === offer.id}
                      onClick={() => setShowDeclineModal(offer.id)}
                    >
                      <ThumbsDown size={13} /> Decline Offer
                    </button>
                    <span style={{ fontSize: 11, color: "var(--sd-slate)", marginLeft: "auto" }}>
                      This decision is final and cannot be reversed.
                    </span>
                  </div>
                )}

                {offer.status === "accepted" && (
                  <div style={{ padding: "14px 20px", background: "rgba(22,163,74,0.04)", display: "flex", gap: 8, alignItems: "center" }}>
                    <CheckCircle2 size={15} color="#16a34a" />
                    <span style={{ fontSize: 13, fontWeight: 700, color: "#16a34a" }}>
                      Offer Accepted! The HR team will contact you shortly with onboarding details.
                    </span>
                  </div>
                )}

                {offer.status === "declined" && (
                  <div style={{ padding: "14px 20px", background: "rgba(220,38,38,0.04)", display: "flex", gap: 8, alignItems: "center" }}>
                    <XCircle size={15} color="#dc2626" />
                    <span style={{ fontSize: 13, color: "#dc2626", fontWeight: 700 }}>
                      You have declined this job offer.
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="sd-modal-overlay">
          <div className="sd-modal">
            <div className="sd-modal-header">
              <div className="sd-modal-icon" style={{ background: "rgba(220,38,38,0.1)" }}>
                <ThumbsDown size={20} color="#dc2626" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="sd-modal-title" style={{ color: "#dc2626" }}>Decline Job Offer</div>
              </div>
            </div>
            <div className="sd-modal-body">
              <p className="sd-modal-desc">
                This will notify the employer that you are declining this job offer. This action is final and cannot be undone.
              </p>
              <div className="sd-form-group">
                <label className="sd-form-label">Reason for declining (optional)</label>
                <textarea
                  className="sd-textarea"
                  placeholder="I have accepted another offer..."
                  value={declineReason}
                  onChange={e => setDeclineReason(e.target.value)}
                  style={{ minHeight: 80 }}
                />
              </div>
            </div>
            <div className="sd-modal-footer">
              <button onClick={() => { setShowDeclineModal(null); setDeclineReason(""); }} className="sd-btn sd-btn-secondary">
                Cancel
              </button>
              <button
                onClick={() => handleRespond(showDeclineModal, "declined", declineReason)}
                disabled={!!responding}
                className="sd-btn"
                style={{ background: "#dc2626", color: "#fff", border: "none" }}
              >
                {responding ? "Declining..." : "Confirm Decline"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
