import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, Video, Link2, ExternalLink, ShieldAlert, Award, RefreshCw, CheckCircle2, Play } from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface MeetingData {
  id: string;
  role: string;
  companyName: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  interviewerName: string;
  platform: string;
  status: string;
  score: number | null;
}

function MeetingStatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === "scheduled" || s === "rescheduled") {
    return <span className="sd-badge info" style={{ background: "rgba(37,99,235,0.08)", color: "var(--sd-blue)" }}>Scheduled</span>;
  }
  if (s === "live") {
    return <span className="sd-badge active" style={{ background: "rgba(245,158,11,0.08)", color: "#f59e0b" }}>Live</span>;
  }
  if (s === "completed" || s === "evaluated") {
    return <span className="sd-badge active" style={{ background: "rgba(16,185,129,0.08)", color: "var(--sd-green)" }}>Completed</span>;
  }
  return <span className="sd-badge inactive">Cancelled</span>;
}

export default function Meetings() {
  const navigate = useNavigate();
  const [meetings, setMeetings] = useState<MeetingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchMeetings = async () => {
    try {
      setRefreshing(true);
      const res = await apiClient.get("/student/interviews");
      if (res.data?.success) {
        setMeetings(res.data.data || []);
      }
    } catch (err: any) {
      setError(err.response?.data?.error?.message || "Failed to load scheduled meetings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, []);

  const formatMeetingDate = (dateStr: string) => {
    try {
      const dt = new Date(dateStr);
      return dt.toLocaleDateString("en-US", { dateStyle: "full" });
    } catch {
      return dateStr;
    }
  };

  const formatMeetingTime = (dateStr: string) => {
    try {
      const dt = new Date(dateStr);
      return dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    } catch {
      return "";
    }
  };

  /**
   * Returns true if a completed meeting ended more than 12 hours ago.
   * Uses scheduledAt + durationMinutes as the meeting end time.
   */
  const isCompletedAndExpired = (meeting: MeetingData): boolean => {
    const s = meeting.status.toLowerCase();
    if (s !== "completed") return false;
    try {
      const startMs = new Date(meeting.scheduledAt).getTime();
      const endMs = startMs + meeting.durationMinutes * 60 * 1000;
      const twelveHrsMs = 12 * 60 * 60 * 1000;
      return Date.now() > endMs + twelveHrsMs;
    } catch {
      return false;
    }
  };

  const upcomingMeetings = meetings.filter(
    m => m.status.toLowerCase() !== "evaluated" &&
         m.status.toLowerCase() !== "cancelled" &&
         !isCompletedAndExpired(m)
  );
  const pastMeetings = meetings.filter(
    m => m.status.toLowerCase() === "evaluated" ||
         m.status.toLowerCase() === "cancelled" ||
         isCompletedAndExpired(m)
  );

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: 16 }}>
        <div className="auth-loading-spinner" />
        <p style={{ color: "var(--sd-slate)", fontSize: 13.5 }}>Loading scheduled meetings...</p>
      </div>
    );
  }

  return (
    <div className="sd-page">
      {/* Header */}
      <div className="sd-page-header">
        <div>
          <h1 className="sd-page-title">Meetings & Interviews</h1>
          <p className="sd-page-subtitle">View and join your live Round 3 interviews with hiring managers.</p>
        </div>
        <button onClick={fetchMeetings} className="sd-btn sd-btn-secondary sd-btn-sm" style={{ gap: 6 }} disabled={refreshing}>
          <RefreshCw size={13} className={refreshing ? "spin" : ""} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.15)", borderRadius: 10, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", marginBottom: 20 }}>
          <ShieldAlert size={16} color="#dc2626" />
          <span style={{ fontSize: 13, color: "#dc2626", fontWeight: 500 }}>{error}</span>
        </div>
      )}

      {/* Upcoming Scheduled Meetings */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 16, fontWeight: 800, color: "var(--sd-ink)", marginBottom: 18, display: "flex", alignItems: "center", gap: 8 }}>
          <Video size={18} color="var(--sd-blue)" />
          Upcoming Interviews ({upcomingMeetings.length})
        </h2>

        {upcomingMeetings.length === 0 ? (
          <div className="db-card" style={{ padding: "48px 20px" }}>
            <div className="sd-empty-state">
              <div className="sd-empty-icon">
                <Calendar size={22} />
              </div>
              <p className="sd-empty-title">No Upcoming Meetings</p>
              <p className="sd-empty-desc">
                No interviews are currently scheduled. Once a recruitment coordinator sets up a meeting with you, it will appear here.
              </p>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {upcomingMeetings.map(meeting => (
              <div key={meeting.id} className="db-card" style={{ padding: 20 }}>
                <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 10, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(37,99,235,0.08)", color: "var(--sd-blue)",
                  }}>
                    <Video size={18} />
                  </div>

                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "var(--sd-ink)" }}>{meeting.role}</div>
                        <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>
                          {meeting.companyName} · Host: {meeting.interviewerName}
                        </div>
                      </div>
                      <MeetingStatusBadge status={meeting.status} />
                    </div>

                    <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--sd-slate)", marginTop: 4 }}>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Calendar size={12} /> {formatMeetingDate(meeting.scheduledAt)}
                      </span>
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <Clock size={12} /> {formatMeetingTime(meeting.scheduledAt)} ({meeting.durationMinutes} min)
                      </span>
                    </div>

                    <div style={{ marginTop: 12 }}>
                      {meeting.meetingLink ? (
                        <button
                          onClick={() => navigate(`/student/meeting-room/${meeting.id}`)}
                          className="sd-btn sd-btn-primary sd-btn-sm"
                          style={{ gap: 6 }}
                        >
                          <Play size={12} fill="currentColor" /> Join Meeting
                        </button>
                      ) : (
                        <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--sd-slate)" }}>
                          <Link2 size={12} /> Meeting link will be shared by recruiter shortly.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Past Meetings */}
      {pastMeetings.length > 0 && (
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: "var(--sd-slate)", marginBottom: 16 }}>
            Past Meetings ({pastMeetings.length})
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {pastMeetings.map(meeting => (
              <div key={meeting.id} className="db-card" style={{ padding: 16, opacity: 0.85 }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 8, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                    background: "rgba(100, 116, 139, 0.08)", color: "var(--sd-slate)",
                  }}>
                    <Video size={16} />
                  </div>

                  <div style={{ flex: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sd-ink)" }}>{meeting.role}</div>
                      <div style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 2 }}>
                        {meeting.companyName} · {formatMeetingDate(meeting.scheduledAt)} · Host: {meeting.interviewerName}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      {meeting.score !== null && (
                        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: "var(--sd-green)", background: "rgba(16,185,129,0.08)", padding: "4px 8px", borderRadius: 6 }}>
                          <Award size={12} /> Score: {meeting.score}/10
                        </div>
                      )}
                      <MeetingStatusBadge status={meeting.status} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
