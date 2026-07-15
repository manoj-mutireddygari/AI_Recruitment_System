import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { 
  Search, 
  MapPin, 
  IndianRupee, 
  Calendar, 
  Briefcase, 
  Eye,
  SlidersHorizontal,
  ChevronRight
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface Application {
  id: string;
  role: string;
  company: string;
  logo?: string;
  companyName?: string;
  location: string;
  salary: string;
  submittedDate: string;
  status: "applied" | "review" | "round1" | "round2" | "round3" | "selected" | "rejected" | "hired" | "offered";
  stageLabel: string;
}

export default function Applications() {
  const navigate = useNavigate();
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const response = await apiClient.get("/student/applications");
      if (response.data?.success) {
        const list = response.data.data.map((app: any) => ({
          id: app.id,
          role: app.role || "Job Position",
          company: app.companyName || app.company || "Company",
          location: app.location || "Remote",
          salary: app.salary || "Not Specified",
          submittedDate: app.submittedDate || "Recently",
          status: app.status || "applied",
          stageLabel: app.stageLabel || "Applied"
        }));
        setApplications(list);
      }
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    if (loading) return;
    gsap.fromTo(
      ".app-row",
      { y: 16, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, stagger: 0.08, ease: "power2.out" }
    );
  }, [filterStatus, loading]);

  const filteredApps = applications.filter(app => {
    if (filterStatus === "all") return true;
    return app.status === filterStatus;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* Header action panel */}
      <div className="viewport-header">
        <div className="viewport-header-title">
          <h1>My Applications</h1>
          <p>Review active hiring status and updates across your recruitment cycles.</p>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "var(--sd-slate)" }}>Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="db-card db-empty-state">
          <div className="db-empty-state-icon">
            <Briefcase size={28} />
          </div>
          <h3>No applications yet</h3>
          <p>Once you apply to a position via the Elevate portal, your journey will track here dynamically.</p>
          <div style={{ marginTop: 16 }}>
            <Link to="/student/join" className="sd-btn sd-btn-primary sd-btn-sm" id="browse-open-jobs-btn">
              Browse Open Jobs
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Filters Bar */}
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {["all", "applied", "review", "round1", "round2", "round3", "selected", "rejected", "offered", "hired"].map((stat) => (
                <button
                  key={stat}
                  onClick={() => setFilterStatus(stat)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: "600",
                    cursor: "pointer",
                    border: "none",
                    background: filterStatus === stat ? "var(--blue)" : "rgba(15,23,42,0.04)",
                    color: filterStatus === stat ? "#ffffff" : "var(--muted)",
                    transition: "all 0.2s ease"
                  }}
                >
                  {stat.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Applications list */}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {filteredApps.length > 0 ? (
              filteredApps.map((app) => (
                <div key={app.id} className="db-card app-row" style={{ padding: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "20px", flexWrap: "wrap" }}>
                  <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "10px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(15,23,42,0.02)", border: "1px solid rgba(15,23,42,0.05)" }}>
                      <span style={{ fontSize: "18px", fontWeight: "800", color: "var(--blue)" }}>
                        {app.company.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 style={{ fontSize: "16px", fontWeight: "800", margin: "0 0 4px 0", color: "var(--ink)" }}>{app.role}</h3>
                      <div style={{ display: "flex", gap: "12px", fontSize: "12px", color: "var(--muted)", fontWeight: "500", flexWrap: "wrap" }}>
                        <span style={{ fontWeight: "700", color: "var(--ink)" }}>{app.company}</span>
                        <span>•</span>
                        <span style={{ display: "flex", alignItems: "center", gap: "3px" }}><MapPin size={12} /> {app.location}</span>
                        <span>•</span>
                        <span style={{ display: "flex", alignItems: "center", gap: "3px" }}><IndianRupee size={12} /> {app.salary}</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                      <span className={`status-badge ${app.status}`}>{app.stageLabel}</span>
                      <span style={{ fontSize: "11px", color: "var(--muted)", marginTop: "4px", fontWeight: "500" }}>Submitted: {app.submittedDate}</span>
                    </div>
                    <button 
                      onClick={() => navigate(`/student/applications/${app.id}`)}
                      className="sidebar-collapse-btn" 
                      style={{ width: "36px", height: "36px", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}
                      aria-label="View Application Pipeline Details"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="db-card db-empty-state">
                <h3>No matches</h3>
                <p>No applications match the selected filter status.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
