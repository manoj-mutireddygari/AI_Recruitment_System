import { useState, useEffect } from "react";
import { User, Building2, Mail, Phone, MapPin, Briefcase, Check, Edit3 } from "lucide-react";
import "../../styles/hr.css";
import { useAuth } from "../../hooks/useAuth";
import { apiClient } from "../../services/api.service";

export default function HRProfile() {
  const { userProfile, refreshProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [data, setData] = useState({
    name: "", designation: "",
    email: "", phone: "", location: "",
    company: "", department: "",
    companySize: "", industry: "",
    website: "",
  });

  useEffect(() => {
    if (userProfile) {
      setData({
        name: userProfile.displayName || "",
        designation: (userProfile as any).designation || "Talent Acquisition",
        email: userProfile.email || "",
        phone: (userProfile as any).phone || "",
        location: (userProfile as any).location || "Remote",
        company: userProfile.company || "Your Company",
        department: (userProfile as any).department || "Human Resources",
        companySize: (userProfile as any).companySize || "51-200 employees",
        industry: (userProfile as any).industry || "Technology",
        website: (userProfile as any).website || "",
      });
    }
  }, [userProfile]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await apiClient.patch("/user/profile", {
        displayName: data.name,
        designation: data.designation,
        phone: data.phone,
        location: data.location,
        company: data.company,
        department: data.department,
        companySize: data.companySize,
        industry: data.industry,
        website: data.website
      });
      await refreshProfile();
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err: any) {
      console.error(err);
      alert(err.response?.data?.error?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="hr-page">
      <div className="hr-page-header">
        <div>
          <h1 className="hr-page-title">Recruiter Profile</h1>
          <p className="hr-page-sub">Manage your professional information and company details.</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {editing ? (
            <>
              <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setEditing(false)}>Cancel</button>
              <button className="hr-btn hr-btn-primary hr-btn-sm" onClick={handleSave} disabled={saving} id="save-hr-profile-btn">
                <Check size={13} /> {saving ? "Saving…" : "Save Changes"}
              </button>
            </>
          ) : (
            <button className="hr-btn hr-btn-secondary hr-btn-sm" onClick={() => setEditing(true)} id="edit-hr-profile-btn">
              <Edit3 size={13} /> Edit Profile
            </button>
          )}
        </div>
      </div>

      <div className="hr-grid-2" style={{ alignItems: "start" }}>
        {/* Recruiter Info */}
        <div className="hr-col">
          <div className="hr-card">
            {/* Avatar */}
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid var(--hr-border)" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(37,99,235,0.08)", border: "2px solid rgba(37,99,235,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, fontWeight: 800, color: "var(--hr-blue)", flexShrink: 0 }}>
                {data.name ? data.name.split(" ").map(w => w[0]).join("").slice(0, 2) : "HR"}
              </div>
              <div style={{ flex: 1 }}>
                {editing
                  ? <input className="hr-input" style={{ fontSize: 16, fontWeight: 700 }} value={data.name} onChange={e => setData(p => ({ ...p, name: e.target.value }))} aria-label="Name" id="profile-name-input" />
                  : <div style={{ fontSize: 18, fontWeight: 800, color: "var(--hr-ink)" }}>{data.name || "HR User"}</div>
                }
                <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 4 }}>{data.designation}</div>
                <span className="hr-badge active" style={{ marginTop: 8, display: "inline-block" }}>HR Account</span>
              </div>
            </div>

            <div className="hr-card-title">Contact Information</div>
            <div className="hr-col" style={{ gap: 12 }}>
              {[
                { icon: Mail,    label: "Email",       key: "email"    as const, type: "email", disabled: true },
                { icon: Phone,   label: "Phone",       key: "phone"    as const },
                { icon: MapPin,  label: "Location",    key: "location" as const },
                { icon: Briefcase, label: "Designation", key: "designation" as const },
              ].map(({ icon: Icon, label, key, type, disabled }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(37,99,235,0.07)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <Icon size={13} color="var(--hr-blue)" />
                  </div>
                  {editing && !disabled
                    ? <input className="hr-input" type={type || "text"} value={data[key]} onChange={e => setData(p => ({ ...p, [key]: e.target.value }))} aria-label={label} id={`profile-${key}-input`} />
                    : <span style={{ fontSize: 13, color: "var(--hr-ink-muted)" }}>{data[key] || "—"}</span>
                  }
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Company Info */}
        <div className="hr-card">
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 20, paddingBottom: 18, borderBottom: "1px solid var(--hr-border)" }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: "rgba(124,58,237,0.08)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Building2 size={22} color="#7c3aed" />
            </div>
            <div style={{ flex: 1 }}>
              {editing
                ? <input className="hr-input" style={{ fontSize: 15, fontWeight: 700 }} value={data.company} onChange={e => setData(p => ({ ...p, company: e.target.value }))} aria-label="Company" id="profile-company-input" />
                : <div>
                    <div style={{ fontSize: 16, fontWeight: 800, color: "var(--hr-ink)" }}>{data.company || "Your Company"}</div>
                    <div style={{ fontSize: 12, color: "var(--hr-slate)", marginTop: 2 }}>{data.industry}</div>
                  </div>
              }
            </div>
          </div>

          <div className="hr-card-title">Organization Details</div>
          <div className="hr-col" style={{ gap: 12 }}>
            {[
              { label: "Department",    key: "department"  as const },
              { label: "Company Size",  key: "companySize" as const },
              { label: "Industry",      key: "industry"    as const },
              { label: "Website",       key: "website"     as const },
            ].map(({ label, key }) => (
              <div key={key}>
                <div style={{ fontSize: 10.5, fontWeight: 700, color: "var(--hr-slate)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{label}</div>
                {editing
                  ? <input className="hr-input" value={data[key]} onChange={e => setData(p => ({ ...p, [key]: e.target.value }))} aria-label={label} id={`profile-${key}-input`} />
                  : <div style={{ fontSize: 13, color: "var(--hr-ink)" }}>{data[key] || "—"}</div>
                }
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
