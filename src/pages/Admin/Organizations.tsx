import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Search, X, Building2, Users, Briefcase, ShieldCheck, AlertTriangle, Trash2, CheckCircle, PauseCircle } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type OrgStatus = "verified" | "suspended" | "pending";

interface Organization {
  id: string;
  name: string;
  industry: string;
  hrCount: number;
  jobCount: number;
  activeRecruitments: number;
  status: OrgStatus;
  registeredAt: string;
  website: string;
  size: string;
  description: string;
}

// Seeds removed - backend will populate

export default function Organizations() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | OrgStatus>("");
  const [selected, setSelected] = useState<Organization | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, ease: "power2.out" });
    }
  }, [selected]);

  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/companies");
      const mapped = response.data.data.map((c: any) => ({
        id: c.id,
        name: c.name,
        industry: c.industry || "Technology",
        hrCount: c.hrCount || 0,
        jobCount: c.jobCount || 0,
        activeRecruitments: c.activeRecruitments || 0,
        status: c.status === "active" ? "verified" : c.status === "suspended" ? "suspended" : "pending",
        registeredAt: c.createdAt ? new Date(c.createdAt._seconds ? c.createdAt._seconds * 1000 : c.createdAt).toLocaleDateString() : "—",
        website: c.website,
        size: c.companySize || "51-200 employees",
        description: c.description || "No description provided."
      }));
      setOrgs(mapped);
    } catch (err) {
      console.error("Failed to load organizations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSuspend = async () => {
    if (!selected) return;
    try {
      await apiClient.patch(`/admin/companies/${selected.id}/status`, { status: "suspended" });
      await fetchCompanies();
      setSelected(null);
    } catch (err) {
      console.error(err);
      alert("Failed to suspend organization.");
    }
  };

  const handleActivate = async () => {
    if (!selected) return;
    try {
      await apiClient.patch(`/admin/companies/${selected.id}/status`, { status: "active" });
      await fetchCompanies();
      setSelected(null);
    } catch (err) {
      console.error(err);
      alert("Failed to activate organization.");
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    try {
      await apiClient.delete(`/admin/companies/${selected.id}`);
      await fetchCompanies();
      setShowDeleteModal(false);
      setSelected(null);
      setDeleteConfirmText("");
    } catch (err) {
      console.error(err);
      alert("Failed to delete organization.");
    }
  };

  const filtered = orgs.filter(o =>
    (statusFilter === "" || o.status === statusFilter) &&
    (search === "" || o.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Organization Management</h1>
          <p className="admin-page-subtitle">Manage companies and their recruitment activity on the platform.</p>
        </div>
        <div className="admin-page-actions">
          <span style={{ fontSize: 12, color: "var(--admin-slate)" }}>{orgs.length} organizations</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 320 }}>
          <Search size={14} className="admin-search-icon" />
          <input className="admin-input" placeholder="Search organizations..." value={search} onChange={e => setSearch(e.target.value)} id="org-search" />
        </div>
        <select className="admin-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} id="org-status-filter">
          <option value="">All Statuses</option>
          <option value="verified">Verified</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </select>
        {(search || statusFilter) && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => { setSearch(""); setStatusFilter(""); }}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-state">
            <div className="admin-empty-icon"><Building2 size={22} /></div>
            <p className="admin-empty-title">No organizations registered yet</p>
            <p className="admin-empty-desc">
              Organizations will appear here once HR accounts are approved and companies complete their onboarding. This list will be managed entirely from this console.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Organization</th>
                <th>Industry</th>
                <th>HR Count</th>
                <th>Active Jobs</th>
                <th>Status</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(org => (
                <tr key={org.id} onClick={() => setSelected(org)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(37,99,235,0.07)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, color: "var(--admin-blue)", flexShrink: 0 }}>
                        {org.name.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{org.name}</div>
                        <div style={{ fontSize: 11, color: "var(--admin-slate)" }}>{org.website}</div>
                      </div>
                    </div>
                  </td>
                  <td className="muted">{org.industry}</td>
                  <td>{org.hrCount}</td>
                  <td>{org.jobCount}</td>
                  <td><span className={`status-badge ${org.status}`}>{org.status}</span></td>
                  <td className="muted">{org.registeredAt}</td>
                  <td>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={e => { e.stopPropagation(); setSelected(org); }}>View</button>
                    </div>
                  </td>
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
              <div className="admin-drawer-title">{selected.name}</div>
              <button className="admin-drawer-close" onClick={() => setSelected(null)} id="close-org-drawer-btn"><X size={14} /></button>
            </div>
            <div className="admin-drawer-body">
              <div style={{ marginBottom: 16 }}>
                <span className={`status-badge ${selected.status}`} style={{ fontSize: 12, padding: "4px 12px" }}>
                  {selected.status}
                </span>
              </div>

              {/* Summary Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
                {[
                  { label: "HR Members", value: selected.hrCount, icon: <Users size={14} color="var(--admin-blue)" /> },
                  { label: "Posted Jobs", value: selected.jobCount, icon: <Briefcase size={14} color="#7c3aed" /> },
                  { label: "Active Hires", value: selected.activeRecruitments, icon: <CheckCircle size={14} color="#059669" /> },
                ].map(stat => (
                  <div key={stat.label} style={{ background: "rgba(15,23,42,0.02)", border: "1px solid var(--admin-border)", borderRadius: 10, padding: "12px 14px", textAlign: "center" }}>
                    <div style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>{stat.icon}</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: "var(--admin-ink)" }}>{stat.value}</div>
                    <div style={{ fontSize: 10, color: "var(--admin-slate)", marginTop: 2 }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Company Info */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                <div className="admin-card-title">Company Profile</div>
                {[
                  { k: "Industry",   v: selected.industry },
                  { k: "Size",       v: selected.size },
                  { k: "Website",    v: selected.website },
                  { k: "Registered", v: selected.registeredAt },
                ].map(r => (
                  <div className="admin-kv-row" key={r.k}>
                    <span className="admin-kv-key">{r.k}</span>
                    <span className="admin-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {selected.description && (
                <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                  <div className="admin-card-title">Description</div>
                  <p style={{ fontSize: 13, color: "var(--admin-ink-muted)", lineHeight: 1.6 }}>{selected.description}</p>
                </div>
              )}
            </div>

            <div className="admin-drawer-footer">
              {selected.status === "verified" ? (
                <button className="admin-btn admin-btn-danger admin-btn-sm" id="suspend-org-btn" onClick={handleSuspend}>
                  <PauseCircle size={13} /> Suspend
                </button>
              ) : selected.status === "suspended" ? (
                <button className="admin-btn admin-btn-success admin-btn-sm" id="activate-org-btn" onClick={handleActivate}>
                  <CheckCircle size={13} /> Activate
                </button>
              ) : null}
              <button
                className="admin-btn admin-btn-secondary admin-btn-sm"
                style={{ marginLeft: "auto" }}
                id="delete-org-btn"
                onClick={() => setShowDeleteModal(true)}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </div>
        </>
      )}

      {/* Delete Modal */}
      {showDeleteModal && selected && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div className="admin-modal-icon" style={{ background: "rgba(220,38,38,0.08)" }}>
                <Trash2 size={20} color="#dc2626" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="admin-modal-title">Delete Organization</div>
              </div>
            </div>
            <div className="admin-modal-body">
              <p className="admin-modal-desc">
                This will permanently delete <strong>{selected.name}</strong> and all associated data including HR accounts, jobs, and applications. This action cannot be undone.
              </p>
              <div className="admin-form-group">
                <label className="admin-form-label">Type <code style={{ background: "#f1f5f9", padding: "1px 5px", borderRadius: 4 }}>{selected.name}</code> to confirm</label>
                <input className="admin-input" value={deleteConfirmText} onChange={e => setDeleteConfirmText(e.target.value)} placeholder={selected.name} id="delete-org-confirm-input" />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(""); }}>Cancel</button>
              <button
                className="admin-btn admin-btn-danger"
                id="confirm-delete-org-btn"
                disabled={deleteConfirmText !== selected.name}
                onClick={handleDelete}
              >
                Delete Organization
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
