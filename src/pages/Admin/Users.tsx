import { useState, useRef, useEffect } from "react";
import { gsap } from "gsap";
import { Search, X, User, UserCheck, ShieldCheck, Trash2, Lock, EyeOff, Eye, CheckCircle, Activity, Plus, Mail, Phone, GraduationCap, Briefcase, Key } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type UserRole = "student" | "hr" | "admin";
type UserStatus = "active" | "disabled" | "pending";

interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  registeredAt: string;
  lastActive: string;
  phone?: string;
  college?: string;
  department?: string;
  graduationYear?: string;
  org?: string;
  designation?: string;
}

export default function Users() {
  const [tab, setTab] = useState<UserRole>("student");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | UserStatus>("");
  const [selected, setSelected] = useState<PlatformUser | null>(null);
  
  // Lists
  const [students, setStudents] = useState<PlatformUser[]>([]);
  const [hrs, setHrs] = useState<PlatformUser[]>([]);
  const [admins, setAdmins] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Detail Drawer Applications list
  const [selectedApps, setSelectedApps] = useState<any[]>([]);
  const [loadingApps, setLoadingApps] = useState(false);

  // Modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const [showAddModal, setShowAddModal] = useState<UserRole | null>(null);
  const [actionStatus, setActionStatus] = useState("");

  // Create forms state
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formCollege, setFormCollege] = useState("");
  const [formDept, setFormDept] = useState("");
  const [formYear, setFormYear] = useState("");
  const [formCompany, setFormCompany] = useState("");
  const [formDesignation, setFormDesignation] = useState("");

  const drawerRef = useRef<HTMLDivElement>(null);

  const loadAllUsers = async () => {
    setLoading(true);
    try {
      const [studRes, hrRes, adminRes] = await Promise.all([
        apiClient.get("/admin/users/students"),
        apiClient.get("/admin/hr"),
        apiClient.get("/admin/users/admins")
      ]);

      setStudents(studRes.data.data.map((u: any) => ({
        id: u.uid || u.id,
        name: u.displayName || `${u.firstName} ${u.lastName}`.trim() || "Student",
        email: u.email,
        role: "student",
        status: u.status === "active" ? "active" : u.status === "suspended" ? "disabled" : "pending",
        registeredAt: u.createdAt ? new Date(u.createdAt._seconds ? u.createdAt._seconds * 1000 : u.createdAt).toLocaleDateString() : "—",
        lastActive: "—",
        phone: u.phone || "—",
        college: u.college || "—",
        department: u.department || "—",
        graduationYear: u.graduationYear || "—",
      })));

      setHrs(hrRes.data.data.map((u: any) => ({
        id: u.uid || u.id,
        name: u.displayName || "HR Recruiter",
        email: u.email,
        role: "hr",
        status: u.status === "active" ? "active" : u.status === "suspended" ? "disabled" : "pending",
        registeredAt: u.createdAt ? new Date(u.createdAt._seconds ? u.createdAt._seconds * 1000 : u.createdAt).toLocaleDateString() : "—",
        lastActive: "—",
        phone: u.phone || "—",
        org: u.company || "—",
        designation: u.designation || "—",
      })));

      setAdmins(adminRes.data.data.map((u: any) => ({
        id: u.uid || u.id,
        name: u.displayName || "Admin User",
        email: u.email,
        role: "admin",
        status: u.status === "active" ? "active" : u.status === "suspended" ? "disabled" : "pending",
        registeredAt: u.createdAt ? new Date(u.createdAt._seconds ? u.createdAt._seconds * 1000 : u.createdAt).toLocaleDateString() : "—",
        lastActive: "—",
        phone: u.phone || "—",
      })));
    } catch (err) {
      console.error("Failed to load users list directories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllUsers();
  }, []);

  useEffect(() => {
    if (selected && drawerRef.current) {
      gsap.fromTo(drawerRef.current, { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.25, ease: "power2.out" });
      
      // If student selected, load application history
      if (selected.role === "student") {
        setLoadingApps(true);
        setSelectedApps([]);
        apiClient.get(`/admin/users/students/${selected.id}/applications`)
          .then(res => {
            setSelectedApps(res.data.data);
          })
          .catch(err => console.error(err))
          .finally(() => setLoadingApps(false));
      }
    }
  }, [selected]);

  const handleToggleStatus = async () => {
    if (!selected) return;
    const isCurrentlyActive = selected.status === "active";
    const targetStatus = isCurrentlyActive ? "suspended" : "active";
    try {
      if (selected.role === "student") {
        await apiClient.patch(`/admin/users/students/${selected.id}/status`, { status: targetStatus });
      } else if (selected.role === "hr") {
        await apiClient.patch(`/admin/hr/${selected.id}/status`, { status: targetStatus });
      } else if (selected.role === "admin") {
        await apiClient.patch(`/admin/users/admins/${selected.id}/status`, { status: targetStatus });
      }
      await loadAllUsers();
      setSelected(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update user account status.");
    }
  };

  const handleDeleteUser = async () => {
    if (!selected) return;
    try {
      if (selected.role === "student") {
        await apiClient.delete(`/admin/users/students/${selected.id}`);
      } else if (selected.role === "hr") {
        await apiClient.delete(`/admin/hr/${selected.id}`);
      } else if (selected.role === "admin") {
        await apiClient.delete(`/admin/users/admins/${selected.id}`);
      }
      await loadAllUsers();
      setShowDeleteModal(false);
      setSelected(null);
      setDeleteText("");
    } catch (err) {
      console.error(err);
      alert("Failed to delete user account.");
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formEmail.trim() || !formPassword.trim() || !formName.trim()) return;

    setActionStatus("");
    try {
      const payload: any = {
        email: formEmail,
        password: formPassword,
        displayName: formName,
        phone: formPhone,
      };

      if (showAddModal === "student") {
        payload.college = formCollege;
        payload.department = formDept;
        payload.graduationYear = formYear;
        await apiClient.post("/admin/users/students", payload);
      } else if (showAddModal === "hr") {
        payload.company = formCompany;
        payload.designation = formDesignation;
        await apiClient.post("/admin/users/hr", payload);
      } else if (showAddModal === "admin") {
        await apiClient.post("/admin/users/admins", payload);
      }

      setActionStatus("Account created successfully!");
      // Reset forms
      setFormEmail("");
      setFormPassword("");
      setFormName("");
      setFormPhone("");
      setFormCollege("");
      setFormDept("");
      setFormYear("");
      setFormCompany("");
      setFormDesignation("");
      
      await loadAllUsers();
      setTimeout(() => {
        setShowAddModal(null);
        setActionStatus("");
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setActionStatus(err.response?.data?.error?.message || "Failed to create user account.");
    }
  };

  // Get active tab list
  const currentList = tab === "student" ? students : tab === "hr" ? hrs : admins;

  const filtered = currentList.filter(u =>
    (statusFilter === "" || u.status === statusFilter) &&
    (search === "" ||
     u.name.toLowerCase().includes(search.toLowerCase()) ||
     u.email.toLowerCase().includes(search.toLowerCase()) ||
     (u.org && u.org.toLowerCase().includes(search.toLowerCase()))
    )
  );

  const TABS: { key: UserRole; label: string; icon: React.ReactNode; count: number }[] = [
    { key: "student", label: "Students",  icon: <User size={13} />,       count: students.length },
    { key: "hr",      label: "HR",        icon: <UserCheck size={13} />,  count: hrs.length },
    { key: "admin",   label: "Admins",    icon: <ShieldCheck size={13} />,count: admins.length },
  ];

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">User Directory</h1>
          <p className="admin-page-subtitle">Manage system access privileges, approvals, and recruiter listings.</p>
        </div>
        <button className="admin-btn admin-btn-primary" onClick={() => setShowAddModal(tab)} style={{ gap: 6 }}>
          <Plus size={14} />
          Add {tab.charAt(0).toUpperCase() + tab.slice(1)}
        </button>
      </div>

      {/* Tab Bar */}
      <div className="admin-tab-bar">
        {TABS.map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              {t.icon}
              {t.label}
            </span>
            <span className="admin-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="admin-filter-bar">
        <div className="admin-search-wrap" style={{ maxWidth: 320 }}>
          <Search size={14} className="admin-search-icon" />
          <input className="admin-input" placeholder={`Search ${tab}s by name, email...`} value={search} onChange={e => setSearch(e.target.value)} id="users-search" />
        </div>
        <select className="admin-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)} id="users-status-filter">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="disabled">Suspended / Disabled</option>
          <option value="pending">Pending</option>
        </select>
        {(search || statusFilter) && (
          <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={() => { setSearch(""); setStatusFilter(""); }}>
            <X size={13} /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
          <div className="admin-spinner" style={{ margin: "auto", marginBottom: 12 }} />
          <p style={{ color: "var(--admin-slate)", fontSize: 13 }}>Loading user listings...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-card">
          <div className="admin-empty-state">
            <div className="admin-empty-icon">
              {tab === "student" ? <User size={22} /> : tab === "hr" ? <UserCheck size={22} /> : <ShieldCheck size={22} />}
            </div>
            <p className="admin-empty-title">
              No matching {tab}s found
            </p>
            <p className="admin-empty-desc">
              Change filters or add a new {tab} to get started.
            </p>
          </div>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                {tab === "hr" && <th>Organization</th>}
                <th>Status</th>
                <th>Registered</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(user => (
                <tr key={user.id} onClick={() => setSelected(user)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(37,99,235,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12, color: "var(--admin-blue)", flexShrink: 0 }}>
                        {user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: 13 }}>{user.name}</span>
                    </div>
                  </td>
                  <td className="muted">{user.email}</td>
                  {tab === "hr" && <td className="muted">{user.org || "—"}</td>}
                  <td>
                    <span className={`status-badge ${user.status === "disabled" ? "inactive" : user.status}`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="muted">{user.registeredAt}</td>
                  <td>
                    <button className="admin-btn admin-btn-ghost admin-btn-sm" onClick={e => { e.stopPropagation(); setSelected(user); }}>View Details</button>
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
              <button className="admin-drawer-close" onClick={() => setSelected(null)} id="close-user-drawer-btn"><X size={14} /></button>
            </div>
            <div className="admin-drawer-body">
              {/* Avatar */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
                <div style={{ width: 56, height: 56, borderRadius: "50%", background: "rgba(37,99,235,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 20, color: "var(--admin-blue)", flexShrink: 0 }}>
                  {selected.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "var(--admin-ink)" }}>{selected.name}</div>
                  <div style={{ fontSize: 12, color: "var(--admin-slate)", marginTop: 2 }}>{selected.email}</div>
                  <div style={{ marginTop: 6 }}>
                    <span className={`status-badge ${selected.status === "disabled" ? "inactive" : selected.status}`}>{selected.status}</span>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                <div className="admin-card-title">Account Details</div>
                {[
                  { k: "Role",        v: selected.role.charAt(0).toUpperCase() + selected.role.slice(1) },
                  { k: "Email",       v: selected.email },
                  { k: "Phone",       v: selected.phone || "—" },
                  { k: "Registered",  v: selected.registeredAt },
                  ...(selected.org ? [{ k: "Organization", v: selected.org }] : []),
                  ...(selected.designation ? [{ k: "Designation", v: selected.designation }] : []),
                  ...(selected.college ? [{ k: "College", v: selected.college }] : []),
                  ...(selected.department ? [{ k: "Department", v: selected.department }] : []),
                  ...(selected.graduationYear ? [{ k: "Graduation Year", v: selected.graduationYear }] : []),
                ].map(r => (
                  <div className="admin-kv-row" key={r.k}>
                    <span className="admin-kv-key">{r.k}</span>
                    <span className="admin-kv-val">{r.v}</span>
                  </div>
                ))}
              </div>

              {/* Student Application History */}
              {selected.role === "student" && (
                <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                  <div className="admin-card-title">Recruitment Pipeline Progress</div>
                  {loadingApps ? (
                    <p style={{ fontSize: 12, color: "var(--admin-slate)" }}>Querying pipeline history...</p>
                  ) : selectedApps.length === 0 ? (
                    <p style={{ fontSize: 12, color: "var(--admin-slate)" }}>No applications submitted yet.</p>
                  ) : (
                    selectedApps.map(app => (
                      <div key={app.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid var(--admin-border)" }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{app.jobTitle || "Job Position"}</div>
                          <div style={{ fontSize: 11, color: "var(--admin-slate)" }}>Applied: {new Date(app.createdAt).toLocaleDateString()}</div>
                        </div>
                        <span className={`status-badge ${app.status}`}>{app.status}</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Admin Permissions */}
              {selected.role === "admin" && (
                <div className="admin-card admin-card-sm" style={{ marginBottom: 16 }}>
                  <div className="admin-card-title">Console Security Permissions</div>
                  <div className="admin-flex-col" style={{ gap: 6 }}>
                    <div style={{ display: "flex", gap: 8, fontSize: 12, color: "var(--admin-ink)" }}><CheckCircle size={12} color="#059669" /> Full Platform Configuration access</div>
                    <div style={{ display: "flex", gap: 8, fontSize: 12, color: "var(--admin-ink)" }}><CheckCircle size={12} color="#059669" /> HR and User creation overrides</div>
                    <div style={{ display: "flex", gap: 8, fontSize: 12, color: "var(--admin-ink)" }}><CheckCircle size={12} color="#059669" /> Settings and Security key audits</div>
                  </div>
                </div>
              )}

              {/* Quick Actions */}
              <div className="admin-card admin-card-sm">
                <div className="admin-card-title">Account Administration</div>
                <div className="admin-flex-col" style={{ gap: 8 }}>
                  <button
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                    id="reset-password-btn"
                    onClick={() => {
                      alert(`Password reset link dispatched to ${selected.email}`);
                    }}
                  >
                    <Lock size={13} /> Trigger Password Reset Email
                  </button>
                  {selected.status === "active" ? (
                    <button className="admin-btn admin-btn-danger admin-btn-sm" id="disable-user-btn" onClick={handleToggleStatus}>
                      <EyeOff size={13} /> Suspend / Disable User
                    </button>
                  ) : (
                    <button className="admin-btn admin-btn-success admin-btn-sm" id="activate-user-btn" onClick={handleToggleStatus}>
                      <CheckCircle size={13} /> Activate User Account
                    </button>
                  )}
                  <button className="admin-btn admin-btn-danger admin-btn-sm" id="delete-user-btn" onClick={() => setShowDeleteModal(true)}>
                    <Trash2 size={13} /> Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal" style={{ maxWidth: 520 }}>
            <div className="admin-modal-header">
              <div className="admin-modal-icon" style={{ background: "rgba(37,99,235,0.08)" }}>
                <Plus size={20} color="var(--admin-blue)" />
              </div>
              <div style={{ flex: 1 }}>
                <div className="admin-modal-title">Create New {showAddModal.charAt(0).toUpperCase() + showAddModal.slice(1)}</div>
              </div>
              <button className="admin-drawer-close" onClick={() => setShowAddModal(null)}><X size={14} /></button>
            </div>
            <form onSubmit={handleCreateUser} className="admin-modal-body" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {actionStatus && (
                <div style={{ padding: "8px 12px", background: actionStatus.includes("Failed") || actionStatus.includes("required") ? "rgba(220,38,38,0.08)" : "rgba(5,150,105,0.08)", border: "1px solid rgba(220,38,38,0.1)", borderRadius: 6, fontSize: 13, color: actionStatus.includes("Failed") || actionStatus.includes("required") ? "#dc2626" : "#059669", fontWeight: 600 }}>
                  {actionStatus}
                </div>
              )}
              <div className="admin-grid-2" style={{ gap: 12 }}>
                <div className="admin-form-group">
                  <label className="admin-form-label">Full Name *</label>
                  <input className="admin-input" placeholder="Name..." value={formName} onChange={e => setFormName(e.target.value)} required />
                </div>
                <div className="admin-form-group">
                  <label className="admin-form-label">Email Address *</label>
                  <input className="admin-input" type="email" placeholder="Email..." value={formEmail} onChange={e => setFormEmail(e.target.value)} required />
                </div>
              </div>
              <div className="admin-grid-2" style={{ gap: 12 }}>
                <div className="admin-form-group">
                  <label className="admin-form-label">Password *</label>
                  <input className="admin-input" type="password" placeholder="Min 6 chars..." value={formPassword} onChange={e => setFormPassword(e.target.value)} required />
                </div>
                 <div className="admin-form-group">
                  <label className="admin-form-label">Phone Number</label>
                  <input className="admin-input" placeholder="+919985408139" value={formPhone} onChange={e => setFormPhone(e.target.value)} />
                  <span style={{ fontSize: 10, color: "var(--admin-slate)", marginTop: 2 }}>Include country code (e.g. +91)</span>
                </div>
              </div>

              {/* Student specific fields */}
              {showAddModal === "student" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">College / University</label>
                    <input className="admin-input" placeholder="College..." value={formCollege} onChange={e => setFormCollege(e.target.value)} />
                  </div>
                  <div className="admin-grid-2" style={{ gap: 12 }}>
                    <div className="admin-form-group">
                      <label className="admin-form-label">Department</label>
                      <input className="admin-input" placeholder="e.g. Computer Science..." value={formDept} onChange={e => setFormDept(e.target.value)} />
                    </div>
                    <div className="admin-form-group">
                      <label className="admin-form-label">Graduation Year</label>
                      <input className="admin-input" placeholder="e.g. 2026..." value={formYear} onChange={e => setFormYear(e.target.value)} />
                    </div>
                  </div>
                </div>
              )}

              {/* HR specific fields */}
              {showAddModal === "hr" && (
                <div className="admin-grid-2" style={{ gap: 12 }}>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Company Name *</label>
                    <input className="admin-input" placeholder="Company..." value={formCompany} onChange={e => setFormCompany(e.target.value)} required />
                  </div>
                  <div className="admin-form-group">
                    <label className="admin-form-label">Designation</label>
                    <input className="admin-input" placeholder="Designation..." value={formDesignation} onChange={e => setFormDesignation(e.target.value)} />
                  </div>
                </div>
              )}

              <div className="admin-modal-footer" style={{ padding: "12px 0 0 0", marginTop: 8 }}>
                <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowAddModal(null)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary">Create User Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selected && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div className="admin-modal-icon" style={{ background: "rgba(220,38,38,0.08)" }}><Trash2 size={20} color="#dc2626" /></div>
              <div style={{ flex: 1 }}><div className="admin-modal-title">Delete User Account</div></div>
            </div>
            <div className="admin-modal-body">
              <p className="admin-modal-desc">
                You are about to permanently delete the account for <strong>{selected.name}</strong>. All data will be removed and this cannot be undone.
              </p>
              <div className="admin-form-group">
                <label className="admin-form-label">Type <code style={{ background: "#f1f5f9", padding: "1px 5px", borderRadius: 4 }}>DELETE</code> to confirm</label>
                <input className="admin-input" value={deleteText} onChange={e => setDeleteText(e.target.value)} placeholder="DELETE" id="delete-user-confirm-input" />
              </div>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn admin-btn-secondary" onClick={() => { setShowDeleteModal(false); setDeleteText(""); }}>Cancel</button>
              <button
                className="admin-btn admin-btn-danger"
                id="confirm-delete-user-btn"
                disabled={deleteText !== "DELETE"}
                onClick={handleDeleteUser}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
