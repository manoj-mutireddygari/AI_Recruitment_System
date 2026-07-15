import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { 
  Mic, MicOff, Video as VideoIcon, VideoOff,
  MessageSquare, FileText, PhoneOff, Camera,
  Play, Monitor, Volume2, Calendar, Clock, Link2,
  User, Building2, ExternalLink, AlertCircle
} from "lucide-react";
import "../../../styles/dashboard.css";
import { apiClient } from "../../../services/api.service";

interface ChatMessage {
  sender: string;
  text: string;
  time: string;
}

interface InterviewData {
  id: string;
  role: string;
  companyName: string;
  scheduledAt: string;
  durationMinutes: number;
  meetingLink: string;
  interviewerName: string;
  platform: string;
  status: string;
}

export default function LiveInterviews() {
  const [inLobby, setInLobby] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [camActive, setCamActive] = useState(true);
  const [micLevel, setMicLevel] = useState(30);
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "notes">("chat");
  const [interviewEnded, setInterviewEnded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [interviews, setInterviews] = useState<InterviewData[]>([]);
  const [selectedInterview, setSelectedInterview] = useState<InterviewData | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Fetch scheduled interviews
  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await apiClient.get("/student/interviews");
        if (response.data?.success) {
          const list: InterviewData[] = response.data.data || [];
          setInterviews(list);
          // Auto-select the nearest upcoming/scheduled interview
          const upcoming = list
            .filter(i => i.status === "scheduled" || i.status === "rescheduled")
            .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
          if (upcoming.length > 0) {
            setSelectedInterview(upcoming[0]);
            setChatMessages([
              { sender: upcoming[0].interviewerName || "Interviewer", text: `Welcome! Your interview for the ${upcoming[0].role} role is scheduled. We'll begin shortly.`, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
            ]);
          }
        }
      } catch (err) {
        console.error("Failed to load interviews:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchInterviews();
  }, []);

  // Webcam in lobby
  useEffect(() => {
    if (inLobby && camActive && !interviewEnded) {
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then((stream) => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch((err) => console.log("Webcam unavailable:", err));
    } else {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    }
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); };
  }, [inLobby, camActive, interviewEnded]);

  // Mic level visualizer
  useEffect(() => {
    if (!inLobby || !micActive) return;
    const interval = setInterval(() => setMicLevel(Math.floor(Math.random() * 50) + 10), 150);
    return () => clearInterval(interval);
  }, [inLobby, micActive]);

  const handleJoinCall = () => {
    if (selectedInterview?.meetingLink) {
      const url = selectedInterview.meetingLink;
      if (url.includes("localhost")) {
        const w = 1200;
        const h = 800;
        const left = (window.screen.width - w) / 2;
        const top = (window.screen.height - h) / 2;
        window.open(url, "InterviewPopup", `width=${w},height=${h},left=${left},top=${top},status=no,resizable=yes,scrollbars=yes`);
      } else {
        window.open(url, "_blank");
      }
    }
    setInLobby(false);
    setInterviewStarted(true);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [
      ...prev,
      { sender: "You", text: chatInput, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }
    ]);
    setChatInput("");
  };

  const handleLeaveCall = () => {
    if (confirm("Are you sure you want to end this interview session?")) {
      setInterviewEnded(true);
      setInterviewStarted(false);
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
        <div className="auth-loading-spinner" />
      </div>
    );
  }

  // No interviews scheduled
  if (interviews.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div className="viewport-header" style={{ borderBottom: "none", paddingBottom: 0 }}>
          <div className="viewport-header-title">
            <h1>Live Interviews</h1>
            <p>Your scheduled interview sessions</p>
          </div>
        </div>
        <div className="db-card db-empty-state" style={{ padding: "64px 20px" }}>
          <div className="db-empty-state-icon" style={{ background: "rgba(37,99,235,0.08)", color: "var(--blue)", width: 64, height: 64 }}>
            <MessageSquare size={32} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px 0" }}>No Interviews Scheduled</h2>
          <p style={{ fontSize: 14, color: "var(--muted)", maxWidth: 420, lineHeight: 1.6, margin: "0 0 24px 0" }}>
            Interview sessions will appear here once an HR team schedules a Round 3 interview for your application.
          </p>
          <Link to="/student/applications" className="auth-btn-primary magnetic" style={{ textDecoration: "none", display: "inline-block", padding: "10px 24px", borderRadius: 10 }}>
            View My Applications
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, height: "100%" }}>
      {/* Header */}
      <div className="viewport-header" style={{ borderBottom: "none", paddingBottom: 0 }}>
        <div className="viewport-header-title">
          <h1>{selectedInterview ? `${selectedInterview.role} – Round 3 Interview` : "Live Interviews"}</h1>
          <p>{selectedInterview ? `${selectedInterview.companyName} · ${selectedInterview.platform}` : "Select an interview"}</p>
        </div>
      </div>

      {/* Interview selector (if multiple) */}
      {interviews.length > 1 && (
        <div className="db-card" style={{ padding: "12px 16px" }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--muted)", marginBottom: 8 }}>YOUR SCHEDULED INTERVIEWS</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {interviews.map(iv => (
              <button
                key={iv.id}
                onClick={() => setSelectedInterview(iv)}
                style={{
                  padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
                  background: selectedInterview?.id === iv.id ? "var(--blue)" : "rgba(15,23,42,0.04)",
                  color: selectedInterview?.id === iv.id ? "#fff" : "var(--ink)",
                  border: "none",
                }}
              >
                {iv.role} · {iv.companyName}
              </button>
            ))}
          </div>
        </div>
      )}

      {interviewEnded ? (
        <div className="db-card db-empty-state" style={{ padding: "64px 20px" }}>
          <div className="db-empty-state-icon" style={{ background: "rgba(37,99,235,0.08)", color: "var(--blue)", width: 64, height: 64 }}>
            <Volume2 size={32} />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, margin: "0 0 8px 0" }}>Interview Completed</h2>
          <p style={{ fontSize: 14, color: "var(--muted)", maxWidth: 420, lineHeight: 1.6, margin: "0 0 24px 0" }}>
            Thank you for your time. The interview has been recorded and evaluation will be conducted by the HR team. Results will be shared in your Results dashboard.
          </p>
          <Link to="/student/results" className="auth-btn-primary magnetic" style={{ textDecoration: "none", display: "inline-block", padding: "10px 24px", borderRadius: 10 }}>
            View Results Dashboard
          </Link>
        </div>
      ) : inLobby && selectedInterview ? (
        /* Lobby */
        <div className="dashboard-grid-3">
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div className="db-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 16px 0" }}>Hardware Check</h3>
              <div style={{ background: "#0f172a", borderRadius: 12, position: "relative", overflow: "hidden", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {camActive ? (
                  <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} aria-label="Camera preview" />
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "rgba(255,255,255,0.4)" }}>
                    <VideoOff size={32} />
                    <span style={{ fontSize: 12, marginTop: 8 }}>Camera Off</span>
                  </div>
                )}
                <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(15,23,42,0.8)", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                  <Camera size={12} /> Local Preview
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 20 }}>
                <button onClick={() => setMicActive(!micActive)} className={`control-btn ${micActive ? "is-active" : ""}`} aria-label="Toggle mic">
                  {micActive ? <Mic size={18} /> : <MicOff size={18} />}
                </button>
                <button onClick={() => setCamActive(!camActive)} className={`control-btn ${camActive ? "is-active" : ""}`} aria-label="Toggle camera">
                  {camActive ? <VideoIcon size={18} /> : <VideoOff size={18} />}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Interview details */}
            <div className="db-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 12px 0" }}>Interview Details</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[
                  { icon: User, label: "Interviewer", value: selectedInterview.interviewerName || "To be confirmed" },
                  { icon: Building2, label: "Company", value: selectedInterview.companyName },
                  { icon: Calendar, label: "Scheduled", value: selectedInterview.scheduledAt ? new Date(selectedInterview.scheduledAt).toLocaleString() : "TBD" },
                  { icon: Clock, label: "Duration", value: `${selectedInterview.durationMinutes} minutes` },
                  { icon: Monitor, label: "Platform", value: selectedInterview.platform },
                ].map(d => {
                  const Icon = d.icon;
                  return (
                    <div key={d.label} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <Icon size={13} color="var(--muted)" style={{ flexShrink: 0 }} />
                      <span style={{ fontSize: 12, color: "var(--muted)", width: 80, flexShrink: 0 }}>{d.label}</span>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--ink)" }}>{d.value}</span>
                    </div>
                  );
                })}
                {selectedInterview.meetingLink && (
                  <a href={selectedInterview.meetingLink} target="_blank" rel="noopener noreferrer"
                    style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12, color: "var(--blue)", marginTop: 4 }}>
                    <Link2 size={12} /> Open Meeting Link <ExternalLink size={10} />
                  </a>
                )}
              </div>
            </div>

            {/* Lobby */}
            <div className="db-card">
              <h3 style={{ fontSize: 15, fontWeight: 700, margin: "0 0 12px 0" }}>Waiting Room</h3>
              <div style={{ marginBottom: 20 }}>
                <span style={{ fontSize: 12, color: "var(--muted)", fontWeight: 600, display: "block", marginBottom: 8 }}>Microphone Input</span>
                <div style={{ height: 8, width: "100%", background: "rgba(15,23,42,0.05)", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: micActive ? `${micLevel}%` : "0%", background: "var(--blue)", transition: "width 0.15s ease" }} />
                </div>
              </div>
              {selectedInterview.meetingLink ? (
                <button onClick={handleJoinCall} className="auth-btn-primary magnetic" style={{ width: "100%", padding: "10px 24px", borderRadius: 10 }}>
                  <Play size={12} fill="currentColor" /> Join via {selectedInterview.platform}
                </button>
              ) : (
                <div style={{ display: "flex", gap: 8, alignItems: "flex-start", background: "rgba(217,119,6,0.06)", padding: 10, borderRadius: 8, border: "1px solid rgba(217,119,6,0.2)" }}>
                  <AlertCircle size={14} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
                  <span style={{ fontSize: 12, color: "#d97706" }}>Meeting link not yet available. The HR team will share it before the scheduled time.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : !inLobby && selectedInterview ? (
        /* Video call workspace */
        <div className="interview-layout">
          <div className="interview-video-pane">
            <div className="video-grid-2">
              <div className="video-box">
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "rgba(255,255,255,0.4)" }}>
                  <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                    {(selectedInterview.interviewerName || "IV").split(" ").map(n => n[0]).join("").slice(0, 2)}
                  </div>
                  <span style={{ fontSize: 12 }}>{selectedInterview.interviewerName || "Interviewer"}</span>
                </div>
                <div className="video-box-label">{selectedInterview.interviewerName} ({selectedInterview.companyName})</div>
              </div>
              <div className="video-box">
                {camActive ? (
                  <video ref={videoRef} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover" }} aria-label="Your camera" />
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "rgba(255,255,255,0.3)" }}>
                    <VideoOff size={24} />
                    <span style={{ fontSize: 11, marginTop: 6 }}>Camera Off</span>
                  </div>
                )}
                <div className="video-box-label">You</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <div className="video-controls">
                <button onClick={() => setMicActive(!micActive)} className={`control-btn ${micActive ? "is-active" : ""}`}>{micActive ? <Mic size={18} /> : <MicOff size={18} />}</button>
                <button onClick={() => setCamActive(!camActive)} className={`control-btn ${camActive ? "is-active" : ""}`}>{camActive ? <VideoIcon size={18} /> : <VideoOff size={18} />}</button>
                <button className="control-btn" aria-label="Share screen"><Monitor size={18} /></button>
                <button onClick={handleLeaveCall} className="control-btn is-danger"><PhoneOff size={18} /></button>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <section className="db-card interview-sidebar" aria-labelledby="chat-sidebar-title">
              <h2 id="chat-sidebar-title" className="sr-only" style={{ display: "none" }}>Interview sidebar</h2>
              <div className="db-tab-bar">
                <button onClick={() => setActiveTab("chat")} className={`db-tab-btn ${activeTab === "chat" ? "is-active" : ""}`}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}><MessageSquare size={14} /> Chat</span>
                </button>
                <button onClick={() => setActiveTab("notes")} className={`db-tab-btn ${activeTab === "notes" ? "is-active" : ""}`}>
                  <span style={{ display: "flex", alignItems: "center", gap: 6 }}><FileText size={14} /> Notes</span>
                </button>
              </div>

              {activeTab === "chat" ? (
                <div style={{ display: "flex", flexDirection: "column", height: "calc(100% - 40px)", flex: 1 }}>
                  <div className="chat-messages-container">
                    {chatMessages.map((msg, idx) => (
                      <div key={idx} className={`chat-bubble ${msg.sender === "You" ? "outgoing" : "incoming"}`}>
                        <strong style={{ display: "block", fontSize: 10, opacity: 0.8, marginBottom: 2 }}>{msg.sender}</strong>
                        {msg.text}
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendMessage} style={{ display: "flex", gap: 8, borderTop: "1px solid rgba(15,23,42,0.06)", paddingTop: 12 }}>
                    <input type="text" value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Type a message..." style={{ flex: 1, padding: "8px 12px", border: "1px solid rgba(15,23,42,0.1)", borderRadius: 8, fontSize: 12, outline: "none" }} />
                    <button type="submit" className="auth-btn-primary magnetic" style={{ padding: "8px 12px", borderRadius: 8, height: "auto" }}>Send</button>
                  </form>
                </div>
              ) : (
                <div style={{ padding: "8px 0", fontSize: 12, lineHeight: 1.6, color: "var(--muted)", flex: 1, overflowY: "auto" }}>
                  <h4 style={{ color: "var(--ink)", fontWeight: 700, margin: "0 0 6px 0" }}>Interview Tips</h4>
                  <ul style={{ paddingLeft: 16, margin: 0 }}>
                    <li>Listen carefully to each question before responding</li>
                    <li>Use the STAR method for behavioral questions</li>
                    <li>Ask clarifying questions when needed</li>
                    <li>Summarize your thought process clearly</li>
                    <li>Thank the interviewer at the end</li>
                  </ul>
                </div>
              )}
            </section>
          </div>
        </div>
      ) : null}
    </div>
  );
}
