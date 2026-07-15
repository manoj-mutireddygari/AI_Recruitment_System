import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Mic, MicOff, Video as VideoIcon, VideoOff,
  MessageSquare, FileText, PhoneOff, Camera,
  Monitor, Clock, User, Play, AlertCircle, Send,
  Hand, Smile, Users, X
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { apiClient } from "../../services/api.service";

interface ChatMessage {
  sender: string;
  text: string;
  time: string;
}

interface Participant {
  uid: string;
  name: string;
  role: string;
  micOn: boolean;
  camOn: boolean;
  handRaised: boolean;
  lastSeen: string;
}

interface Reaction {
  id: string;
  sender: string;
  emoji: string;
  timestamp: number;
}

const themeStyles = {
  midnight: { bg: "#090d16", card: "rgba(15,23,42,0.45)", border: "rgba(255,255,255,0.08)", header: "rgba(15,23,42,0.6)", text: "#fff" },
  obsidian: { bg: "#02040a", card: "rgba(20,20,30,0.5)", border: "rgba(255,255,255,0.05)", header: "rgba(10,10,15,0.7)", text: "#f8fafc" },
  cyber: { bg: "#0f172a", card: "rgba(30,41,59,0.5)", border: "rgba(255,255,255,0.1)", header: "rgba(30,41,59,0.8)", text: "#cbd5e1" },
  light: { bg: "#f1f5f9", card: "rgba(255, 255, 255, 0.8)", border: "rgba(15, 23, 42, 0.08)", header: "rgba(255, 255, 255, 0.7)", text: "#0f172a" }
};

export default function MeetingRoom() {
  const { id: interviewId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userProfile, currentUser } = useAuth();
  
  const isHost = userProfile?.role === "hr" || userProfile?.role === "admin";
  
  const [loading, setLoading] = useState(true);
  const [meeting, setMeeting] = useState<any>(null);
  
  const [inLobby, setInLobby] = useState(true);
  const [micActive, setMicActive] = useState(true);
  const [camActive, setCamActive] = useState(true);
  const [screenShareActive, setScreenShareActive] = useState(false);
  const [micLevel, setMicLevel] = useState(10);
  
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "notes">("chat");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [evaluationNotes, setEvaluationNotes] = useState("");
  
  // Enterprise Zoom features states
  const [theme, setTheme] = useState<"midnight" | "obsidian" | "cyber" | "light">("light");
  const [handRaised, setHandRaised] = useState(false);
  const [showReactionsMenu, setShowReactionsMenu] = useState(false);
  const [showParticipantsList, setShowParticipantsList] = useState(false);
  const [pinnedParticipantId, setPinnedParticipantId] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [localReactions, setLocalReactions] = useState<Reaction[]>([]);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [showEndModal, setShowEndModal] = useState(false);

  // Draggable score & submissions feature
  const [showScorePanel, setShowScorePanel] = useState(false);
  const [scoresData, setScoresData] = useState<any>(null);
  const [scoresLoading, setScoresLoading] = useState(false);
  
  // MCQ Modal State
  const [showMcqDetails, setShowMcqDetails] = useState(false);
  const [mcqDragPos, setMcqDragPos] = useState({ x: 100, y: 80 });
  const [draggingMcq, setDraggingMcq] = useState(false);
  const mcqDragStart = useRef({ x: 0, y: 0 });
  
  // Coding Modal State
  const [showCodingDetails, setShowCodingDetails] = useState(false);
  const [selectedCodingProblem, setSelectedCodingProblem] = useState<any>(null);
  const [codingDragPos, setCodingDragPos] = useState({ x: 150, y: 120 });
  const [draggingCoding, setDraggingCoding] = useState(false);
  const codingDragStart = useRef({ x: 0, y: 0 });

  // Code Viewer Popup State
  const [showCodePopup, setShowCodePopup] = useState(false);
  const [codePopupProblem, setCodePopupProblem] = useState<any>(null);
  const [codeDragPos, setCodeDragPos] = useState({ x: 200, y: 160 });
  const [draggingCode, setDraggingCode] = useState(false);
  const codeDragStart = useRef({ x: 0, y: 0 });

  // PDF Resume Popup State
  const [showResumePopup, setShowResumePopup] = useState(false);
  const [resumeDragPos, setResumeDragPos] = useState({ x: 250, y: 200 });
  const [draggingResume, setDraggingResume] = useState(false);
  const resumeDragStart = useRef({ x: 0, y: 0 });

  // DOM video element refs — use refs (not state) so assignments are synchronous
  const localVideoLobbyRef = useRef<HTMLVideoElement | null>(null);
  const localVideoPipRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const micIntervalRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  
  const joinCallCalledRef = useRef(false);
  const processedIceCandidates = useRef<Set<string>>(new Set());

  // Helper: push a stream to all local video elements that are currently mounted
  const assignLocalStream = useCallback((stream: MediaStream | null) => {
    [localVideoLobbyRef.current, localVideoPipRef.current].forEach(el => {
      if (el && stream && el.srcObject !== stream) el.srcObject = stream;
    });
  }, []);

  // Helper: push remote stream to remote video element
  const assignRemoteStream = useCallback((stream: MediaStream | null) => {
    const el = remoteVideoRef.current;
    if (el && stream && el.srcObject !== stream) el.srcObject = stream;
  }, []);

  // Callback refs — called by React when the element mounts/unmounts
  const localVideoLobbyCallback = useCallback((el: HTMLVideoElement | null) => {
    localVideoLobbyRef.current = el;
    if (el && localStreamRef.current) el.srcObject = localStreamRef.current;
  }, []);

  const localVideoPipCallback = useCallback((el: HTMLVideoElement | null) => {
    localVideoPipRef.current = el;
    if (el && localStreamRef.current) el.srcObject = localStreamRef.current;
  }, []);

  const remoteVideoCallback = useCallback((el: HTMLVideoElement | null) => {
    remoteVideoRef.current = el;
    if (el && remoteStreamRef.current) el.srcObject = remoteStreamRef.current;
  }, []);

  // Whenever remoteConnected flips true, push the stream into the video element
  useEffect(() => {
    if (remoteConnected && remoteStreamRef.current) {
      assignRemoteStream(remoteStreamRef.current);
    }
  }, [remoteConnected, assignRemoteStream]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const fetchMeetingData = async () => {
    if (!interviewId) return;
    try {
      const endpoint = isHost ? `/hr/interviews/${interviewId}` : `/student/interviews/${interviewId}`;
      const res = await apiClient.get(
        endpoint + `?micOn=${micActive}&camOn=${camActive}&handRaised=${handRaised}`
      );
      if (res.data?.success) {
        const data = res.data.data;
        setMeeting(data);
        setChatMessages(data.chatMessages || []);
        setParticipants(data.participants || []);
        
        // Sync reactions dynamically with independent timeouts
        if (data.reactions) {
          const now = Date.now();
          data.reactions.forEach((react: Reaction) => {
            if (now - react.timestamp < 6000) {
              setLocalReactions(prev => {
                if (prev.some(r => r.id === react.id)) return prev;
                return [...prev, react];
              });
              setTimeout(() => {
                setLocalReactions(prev => prev.filter(r => r.id !== react.id));
              }, 4000);
            }
          });
        }
        
        if (data.notes && isHost) {
          setEvaluationNotes(data.notes);
        }
        
        // Host admitted client logic
        if (data.studentAdmitted && !isHost && inLobby) {
          handleJoinCall();
        }
        
        // WebRTC Signaling Handshaking Process
        if (peerConnectionRef.current) {
          const pc = peerConnectionRef.current;
          
          // 1. Student handles offer
          if (!isHost && !pc.remoteDescription && data.offer) {
            if (localStreamRef.current) {
              localStreamRef.current.getTracks().forEach(track => {
                const senders = pc.getSenders();
                if (!senders.some(s => s.track?.kind === track.kind)) {
                  pc.addTrack(track, localStreamRef.current!);
                }
              });
            }
            await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await apiClient.post(`/student/interviews/${interviewId}/signal`, { answer });
          }
          
          // 2. HR Host handles answer
          if (isHost && !pc.remoteDescription && data.answer) {
            await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
          }
          
          // 3. Process remote ICE candidates
          if (pc.remoteDescription && data.candidates) {
            data.candidates.forEach((cand: any) => {
              const candidateStr = JSON.stringify(cand);
              if (!processedIceCandidates.current.has(candidateStr)) {
                processedIceCandidates.current.add(candidateStr);
                pc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
              }
            });
          }
        }

        // HR closed or ended meeting check
        if (data.status === "completed" || data.status === "evaluated") {
          cleanupStreams();
          alert("This meeting has been ended by the host.");
          navigate(isHost ? `/hr/recruitments/${data.recruitmentId}` : "/student/meetings");
        }
      }
    } catch (err: any) {
      console.error("Fetch meeting error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetingData();
    const interval = setInterval(fetchMeetingData, 2000);
    return () => clearInterval(interval);
  }, [interviewId, isHost, inLobby, micActive, camActive, handRaised]);

  // Initial local camera stream acquisition
  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        localStreamRef.current = stream;
        assignLocalStream(stream);
      })
      .catch((err) => {
        console.error("Camera/Mic access denied:", err);
        alert("Please enable camera and microphone permissions to join the call.");
      });

    return () => {
      cleanupStreams();
    };
  }, []);

  // Manage mic level monitoring interval only while in the lobby to prevent high-frequency re-render lag
  useEffect(() => {
    if (!inLobby) {
      if (micIntervalRef.current) {
        clearInterval(micIntervalRef.current);
        micIntervalRef.current = null;
      }
      return;
    }

    micIntervalRef.current = setInterval(() => {
      setMicLevel(Math.floor(Math.random() * 60) + 10);
    }, 100);

    return () => {
      if (micIntervalRef.current) {
        clearInterval(micIntervalRef.current);
        micIntervalRef.current = null;
      }
    };
  }, [inLobby]);

  // Track enable / disable states toggling
  useEffect(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = camActive;
      }
    }
  }, [camActive]);

  useEffect(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = micActive;
      }
    }
  }, [micActive]);

  const cleanupStreams = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
  };

  // Student enters waiting lobby notify host
  const handleEnterLobby = async () => {
    if (!interviewId) return;
    try {
      await apiClient.patch(`/student/interviews/${interviewId}/lobby`);
      fetchMeetingData();
    } catch (err) {
      console.error("Lobby update error:", err);
    }
  };

  // HR admits the student
  const handleAdmitStudent = async () => {
    if (!interviewId) return;
    try {
      await apiClient.patch(`/hr/interviews/${interviewId}/admit`);
      handleJoinCall();
    } catch (err) {
      console.error("Admit candidate error:", err);
    }
  };

  // Start peer connection & join the active call room
  const handleJoinCall = async () => {
    if (joinCallCalledRef.current) return;
    joinCallCalledRef.current = true;
    
    setInLobby(false);
    setInterviewStarted(true);
    
    // WebRTC Signaling Configuration
    const servers = {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" },
        // Free TURN relay for NAT traversal (screen share & symmetric NAT)
        {
          urls: "turn:openrelay.metered.ca:80",
          username: "openrelayproject",
          credential: "openrelayproject"
        },
        {
          urls: "turn:openrelay.metered.ca:443",
          username: "openrelayproject",
          credential: "openrelayproject"
        }
      ]
    };
    
    const pc = new RTCPeerConnection(servers);
    peerConnectionRef.current = pc;
    
    const addLocalTracks = () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => {
          const senders = pc.getSenders();
          if (!senders.some(s => s.track?.kind === track.kind)) {
            pc.addTrack(track, localStreamRef.current!);
          }
        });
      }
    };

    addLocalTracks();

    // Build a single MediaStream that accumulates all incoming tracks
    const remoteStream = new MediaStream();
    remoteStreamRef.current = remoteStream;
    
    pc.ontrack = (event) => {
      // Add every incoming track; replace any existing track of the same kind
      event.streams[0].getTracks().forEach(incomingTrack => {
        const existing = remoteStream.getTracks().find(t => t.kind === incomingTrack.kind);
        if (existing) remoteStream.removeTrack(existing);
        remoteStream.addTrack(incomingTrack);
      });
      // Push the stream to the video element — ref is guaranteed to exist
      // because React renders the remote video element as soon as we leave lobby
      const remoteEl = remoteVideoRef.current;
      if (remoteEl) {
        remoteEl.srcObject = remoteStream;
        remoteEl.play().catch(() => {});
      }
      setRemoteConnected(true);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && interviewId) {
        const endpoint = isHost ? `/hr/interviews/${interviewId}/signal` : `/student/interviews/${interviewId}/signal`;
        apiClient.post(endpoint, { candidate: event.candidate.toJSON() }).catch(() => {});
      }
    };

    // Log connection state changes for debugging
    pc.onconnectionstatechange = () => {
      console.log("[WebRTC] Connection state:", pc.connectionState);
    };
    pc.onicegatheringstatechange = () => {
      console.log("[WebRTC] ICE gathering state:", pc.iceGatheringState);
    };

    // HR Host initiates offer only after local tracks are successfully bound
    if (isHost) {
      const initOffer = async () => {
        if (!localStreamRef.current) {
          setTimeout(initOffer, 200);
          return;
        }
        addLocalTracks();
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          await apiClient.post(`/hr/interviews/${interviewId}/signal`, { offer });
        } catch (err) {
          console.error("Error creating offer:", err);
        }
      };
      
      initOffer();
    }
  };

  // Send real-time chat message to Firestore chat messages list
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !interviewId) return;
    
    try {
      const endpoint = isHost ? `/hr/interviews/${interviewId}/chat` : `/student/interviews/${interviewId}/chat`;
      await apiClient.post(endpoint, {
        sender: isHost ? "Host (HR)" : userProfile?.displayName || "Candidate",
        text: chatInput.trim()
      });
      setChatInput("");
      fetchMeetingData();
    } catch (err) {
      console.error("Chat send error:", err);
    }
  };

  // Send emoji reaction
  const handleSendReaction = async (emoji: string) => {
    if (!interviewId) return;
    setShowReactionsMenu(false);
    try {
      const endpoint = isHost ? `/hr/interviews/${interviewId}/react` : `/student/interviews/${interviewId}/react`;
      await apiClient.post(endpoint, { emoji });
      fetchMeetingData();
    } catch (err) {
      console.error("React send error:", err);
    }
  };

  // Save HR notes to Firestore
  const handleSaveNotes = async () => {
    if (!interviewId) return;
    try {
      await apiClient.patch(`/hr/interviews/${interviewId}/notes`, {
        notes: evaluationNotes
      });
      alert("Evaluation notes updated successfully!");
    } catch (err) {
      console.error("Save notes error:", err);
    }
  };

  // Toggle Screen Sharing with dynamic WebRTC track swapping
  const handleToggleScreenShare = async () => {
    if (!screenShareActive) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        screenStreamRef.current = stream;
        setScreenShareActive(true);
        
        // Show screen in local PiP
        const pipEl = localVideoPipRef.current;
        if (pipEl) pipEl.srcObject = stream;
        const lobbyEl = localVideoLobbyRef.current;
        if (lobbyEl) lobbyEl.srcObject = stream;

        const screenVideoTrack = stream.getVideoTracks()[0];
        if (peerConnectionRef.current && screenVideoTrack) {
          const videoSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === "video");
          if (videoSender) {
            await videoSender.replaceTrack(screenVideoTrack);
          } else {
            // Sender doesn't exist yet — add the track
            peerConnectionRef.current.addTrack(screenVideoTrack, stream);
          }
        }

        // Also replace audio track if screen has audio
        const screenAudioTrack = stream.getAudioTracks()[0];
        if (peerConnectionRef.current && screenAudioTrack) {
          const audioSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === "audio");
          if (audioSender) await audioSender.replaceTrack(screenAudioTrack);
        }

        screenVideoTrack.onended = () => stopScreenSharing();
      } catch (err) {
        console.error("Screen share error:", err);
      }
    } else {
      stopScreenSharing();
    }
  };

  const stopScreenSharing = async () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(t => t.stop());
      screenStreamRef.current = null;
    }
    setScreenShareActive(false);
    // Restore webcam stream to local video elements
    if (localStreamRef.current) {
      assignLocalStream(localStreamRef.current);
    }
    if (peerConnectionRef.current && localStreamRef.current) {
      const webcamVideoTrack = localStreamRef.current.getVideoTracks()[0];
      if (webcamVideoTrack) {
        const videoSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === "video");
        if (videoSender) await videoSender.replaceTrack(webcamVideoTrack);
      }
      const webcamAudioTrack = localStreamRef.current.getAudioTracks()[0];
      if (webcamAudioTrack) {
        const audioSender = peerConnectionRef.current.getSenders().find(s => s.track?.kind === "audio");
        if (audioSender) await audioSender.replaceTrack(webcamAudioTrack);
      }
    }
  };

  // End or Leave Interview Call
  const handleEndCall = async () => {
    if (!meeting || !interviewId) return;
    setShowEndModal(true);
  };

  const confirmEndCall = async () => {
    setShowEndModal(false);
    cleanupStreams();
    if (isHost) {
      await apiClient.patch(`/hr/interviews/${interviewId}/end`);
      navigate(`/hr/recruitments/${meeting.recruitmentId}`);
    } else {
      navigate("/student/meetings");
    }
  };

  // Draggable score & submissions feature handlers
  const handleToggleScorePanel = async () => {
    if (showScorePanel) {
      setShowScorePanel(false);
      return;
    }
    
    setShowScorePanel(true);
    if (!meeting?.applicationId) return;
    
    setScoresLoading(true);
    try {
      const res = await apiClient.get(`/hr/applications/${meeting.applicationId}/scores-and-submissions`);
      if (res.data?.success) {
        setScoresData(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch application score details", err);
    } finally {
      setScoresLoading(false);
    }
  };

  const onMcqMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".drag-handle")) {
      setDraggingMcq(true);
      mcqDragStart.current = { x: e.clientX - mcqDragPos.x, y: e.clientY - mcqDragPos.y };
    }
  };

  const onCodingMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".drag-handle")) {
      setDraggingCoding(true);
      codingDragStart.current = { x: e.clientX - codingDragPos.x, y: e.clientY - codingDragPos.y };
    }
  };

  const onCodeMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".drag-handle")) {
      setDraggingCode(true);
      codeDragStart.current = { x: e.clientX - codeDragPos.x, y: e.clientY - codeDragPos.y };
    }
  };

  const onResumeMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".drag-handle")) {
      setDraggingResume(true);
      resumeDragStart.current = { x: e.clientX - resumeDragPos.x, y: e.clientY - resumeDragPos.y };
    }
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (draggingMcq) {
        setMcqDragPos({
          x: e.clientX - mcqDragStart.current.x,
          y: e.clientY - mcqDragStart.current.y
        });
      }
      if (draggingCoding) {
        setCodingDragPos({
          x: e.clientX - codingDragStart.current.x,
          y: e.clientY - codingDragStart.current.y
        });
      }
      if (draggingCode) {
        setCodeDragPos({
          x: e.clientX - codeDragStart.current.x,
          y: e.clientY - codeDragStart.current.y
        });
      }
      if (draggingResume) {
        setResumeDragPos({
          x: e.clientX - resumeDragStart.current.x,
          y: e.clientY - resumeDragStart.current.y
        });
      }
    };

    const handleMouseUp = () => {
      setDraggingMcq(false);
      setDraggingCoding(false);
      setDraggingCode(false);
      setDraggingResume(false);
    };

    if (draggingMcq || draggingCoding || draggingCode || draggingResume) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingMcq, draggingCoding, draggingCode, draggingResume]);

  if (loading || !meeting) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: 16, background: "#f1f5f9" }}>
        <div className="auth-loading-spinner" />
        <p style={{ color: "var(--sd-slate)", fontSize: 13.5 }}>Connecting to secure server room...</p>
      </div>
    );
  }

  const currentTheme = themeStyles[theme];
  const badgeStatus = meeting.status.toUpperCase();

  // ── End-call confirmation modal ────────────────────────────────
  const renderEndCallModal = () => (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
      animation: "fadeInBackdrop 0.18s ease"
    }}>
      <style>{`
        @keyframes fadeInBackdrop { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideUpModal {
          from { transform: translateY(24px); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
      `}</style>
      <div style={{
        background: currentTheme.card,
        backdropFilter: "blur(20px)",
        border: `1px solid ${currentTheme.border}`,
        borderRadius: 20,
        padding: "32px 36px",
        width: 420,
        maxWidth: "90vw",
        boxShadow: "0 24px 64px rgba(0,0,0,0.45)",
        animation: "slideUpModal 0.22s cubic-bezier(0.34,1.56,0.64,1)",
        display: "flex",
        flexDirection: "column",
        gap: 20
      }}>
        {/* Icon + title */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, textAlign: "center" }}>
          <div style={{
            width: 60, height: 60, borderRadius: "50%",
            background: "rgba(239,68,68,0.1)",
            border: "2px solid rgba(239,68,68,0.25)",
            display: "flex", alignItems: "center", justifyContent: "center"
          }}>
            <PhoneOff size={26} color="#ef4444" />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: currentTheme.text }}>
              {isHost ? "End Interview?" : "Leave Meeting?"}
            </h2>
            <p style={{ margin: "8px 0 0 0", fontSize: 13.5, color: "var(--sd-slate)", lineHeight: 1.55 }}>
              {isHost
                ? "This will end the session for all participants and mark the interview as completed."
                : "You will leave the interview room. The session will continue without you."}
            </p>
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: currentTheme.border }} />

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 12 }}>
          <button
            onClick={() => setShowEndModal(false)}
            style={{
              flex: 1, padding: "11px 20px", borderRadius: 10, border: `1px solid ${currentTheme.border}`,
              background: "transparent", color: currentTheme.text,
              fontSize: 13.5, fontWeight: 700, cursor: "pointer",
              transition: "background 0.15s"
            }}
            onMouseEnter={e => (e.currentTarget.style.background = theme === "light" ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            Cancel
          </button>
          <button
            onClick={confirmEndCall}
            style={{
              flex: 1, padding: "11px 20px", borderRadius: 10, border: "none",
              background: "#ef4444", color: "#fff",
              fontSize: 13.5, fontWeight: 700, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              transition: "background 0.15s"
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "#dc2626")}
            onMouseLeave={e => (e.currentTarget.style.background = "#ef4444")}
          >
            <PhoneOff size={14} />
            {isHost ? "End for Everyone" : "Leave Session"}
          </button>
        </div>
      </div>
    </div>
  );
  
  const renderMcqDetailsPopup = () => {
    if (!scoresData?.mcqSubmission) return null;
    const { questions, gradedAnswers } = scoresData.mcqSubmission;
    return (
      <div style={{
        position: "fixed",
        left: mcqDragPos.x,
        top: mcqDragPos.y,
        width: 600,
        height: 500,
        background: theme === "light" ? "#ffffff" : "#1e293b",
        border: `1px solid ${currentTheme.border}`,
        borderRadius: 16,
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
      onMouseDown={onMcqMouseDown}
      >
        <div className="drag-handle" style={{
          padding: "14px 20px",
          background: theme === "light" ? "#f8fafc" : "rgba(15,23,42,0.6)",
          borderBottom: `1px solid ${currentTheme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "move",
          userSelect: "none"
        }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: currentTheme.text }}>
            Round 1 MCQ Details (Drag Header to Move)
          </span>
          <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowMcqDetails(false)} style={{ background: "none", border: "none", color: currentTheme.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", minHeight: 0, padding: 20, display: "flex", flexDirection: "column", gap: 16 }}>
          {questions.map((q: any, i: number) => {
            const graded = gradedAnswers[q.id] || gradedAnswers[String(q.id)] || {};
            const isCorrect = graded.isCorrect;
            const studentAns = graded.studentAnswer;
            return (
              <div key={q.id || i} style={{
                padding: 14,
                borderRadius: 10,
                border: `1px solid ${isCorrect ? "rgba(16,185,129,0.2)" : studentAns !== null ? "rgba(239,68,68,0.2)" : "rgba(148,163,184,0.2)"}`,
                background: isCorrect ? "rgba(16,185,129,0.03)" : studentAns !== null ? "rgba(239,68,68,0.03)" : "rgba(148,163,184,0.02)"
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 8 }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: currentTheme.text }}>Q{i+1}: {q.question}</span>
                  <span style={{
                    fontSize: 10,
                    fontWeight: 800,
                    padding: "3px 6px",
                    borderRadius: 6,
                    color: isCorrect ? "#10b981" : studentAns !== null ? "#ef4444" : "#94a3b8",
                    background: isCorrect ? "rgba(16,185,129,0.08)" : studentAns !== null ? "rgba(239,68,68,0.08)" : "rgba(148,163,184,0.08)"
                  }}>
                    {isCorrect ? "Correct" : studentAns !== null ? "Incorrect" : "Unanswered"}
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {q.options.map((opt: string, oi: number) => {
                    const isSelected = studentAns === oi || studentAns === String(oi);
                    const isCorrectOpt = q.correctIndex === oi || String(q.correctIndex) === String(oi);
                    return (
                      <div key={oi} style={{
                        padding: "6px 10px",
                        borderRadius: 6,
                        fontSize: 12,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        background: isCorrectOpt ? "rgba(16,185,129,0.1)" : isSelected ? "rgba(239,68,68,0.1)" : "transparent",
                        border: `1px solid ${isCorrectOpt ? "rgba(16,185,129,0.2)" : isSelected ? "rgba(239,68,68,0.2)" : "transparent"}`
                      }}>
                        <span style={{ color: isCorrectOpt ? "#10b981" : isSelected ? "#ef4444" : currentTheme.text }}>
                          {String.fromCharCode(65 + oi)}. {opt}
                        </span>
                        {isCorrectOpt && <span style={{ fontSize: 10, fontWeight: 800, color: "#10b981" }}>Correct Option</span>}
                        {!isCorrectOpt && isSelected && <span style={{ fontSize: 10, fontWeight: 800, color: "#ef4444" }}>Selected Option</span>}
                      </div>
                    );
                  })}
                </div>
                {q.explanation && (
                  <p style={{ fontSize: 11, fontStyle: "italic", color: "var(--sd-slate)", margin: "8px 0 0 0", borderTop: `1px solid ${currentTheme.border}`, paddingTop: 6 }}>
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderCodingDetailsPopup = () => {
    if (!scoresData?.codingSubmission) return null;
    const { questions, codingResults } = scoresData.codingSubmission;

    return (
      <div style={{
        position: "fixed",
        left: codingDragPos.x,
        top: codingDragPos.y,
        width: 550,
        height: 420,
        background: theme === "light" ? "#ffffff" : "#1e293b",
        border: `1px solid ${currentTheme.border}`,
        borderRadius: 16,
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
      onMouseDown={onCodingMouseDown}
      >
        <div className="drag-handle" style={{
          padding: "14px 20px",
          background: theme === "light" ? "#f8fafc" : "rgba(15,23,42,0.6)",
          borderBottom: `1px solid ${currentTheme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "move",
          userSelect: "none"
        }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: currentTheme.text }}>
            Round 2 Coding Problems (Drag Header to Move)
          </span>
          <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowCodingDetails(false)} style={{ background: "none", border: "none", color: currentTheme.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", minHeight: 0, padding: 20, display: "flex", flexDirection: "column", gap: 14 }}>
          {questions.map((q: any, i: number) => {
            const qRes = codingResults.find((r: any) => String(r.questionId) === String(q.id)) || {};
            const passed = qRes.passedCases === qRes.totalCases && qRes.totalCases > 0;
            return (
              <div key={q.id || i} style={{
                padding: 14,
                borderRadius: 10,
                border: `1px solid ${passed ? "rgba(16,185,129,0.2)" : qRes.score > 0 ? "rgba(234,179,8,0.2)" : "rgba(239,68,68,0.2)"}`,
                background: passed ? "rgba(16,185,129,0.03)" : qRes.score > 0 ? "rgba(234,179,8,0.03)" : "rgba(239,68,68,0.02)",
                display: "flex",
                flexDirection: "column",
                gap: 8
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: currentTheme.text }}>P{i+1}: {q.title}</span>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 4 }}>
                      <span style={{ fontSize: 9, fontWeight: 800, padding: "2px 5px", borderRadius: 4, textTransform: "uppercase", background: q.difficulty === "Easy" ? "rgba(16,185,129,0.1)" : q.difficulty === "Medium" ? "rgba(234,179,8,0.1)" : "rgba(239,68,68,0.1)", color: q.difficulty === "Easy" ? "#10b981" : q.difficulty === "Medium" ? "#eab308" : "#ef4444" }}>
                        {q.difficulty}
                      </span>
                      <span style={{ fontSize: 10, color: "var(--sd-slate)" }}>{q.marks} marks</span>
                    </div>
                  </div>
                  <div style={{ textAlign: "right", display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: passed ? "#10b981" : qRes.score > 0 ? "#eab308" : "#ef4444" }}>
                      Score: {qRes.score || 0}/{qRes.maxScore || 35}
                    </span>
                    <span style={{ fontSize: 10, color: "var(--sd-slate)", marginTop: 2 }}>
                      {qRes.passedCases || 0}/{qRes.totalCases || 0} cases passed
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4, borderTop: `1px solid ${currentTheme.border}`, paddingTop: 8 }}>
                  <span style={{ fontSize: 11, color: "var(--sd-slate)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "60%" }}>
                    Language: {qRes.language || "javascript"}
                  </span>
                  <button
                    onClick={() => {
                      setCodePopupProblem(q);
                      setShowCodePopup(true);
                    }}
                    style={{
                      padding: "4px 10px",
                      border: "none",
                      background: "#10b981",
                      color: "#fff",
                      borderRadius: 6,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4
                    }}
                  >
                    View Code
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderCodeSubmissionPopup = () => {
    if (!scoresData?.codingSubmission || !codePopupProblem) return null;
    const { codingResults } = scoresData.codingSubmission;
    const answers = scoresData.codingSubmission.answers || {};
    const q = codePopupProblem;
    const qRes = codingResults.find((r: any) => String(r.questionId) === String(q.id)) || {};
    const submittedCode = answers[q.id] || answers[String(q.id)] || "";

    return (
      <div style={{
        position: "fixed",
        left: codeDragPos.x,
        top: codeDragPos.y,
        width: 650,
        height: 500,
        background: theme === "light" ? "#ffffff" : "#1e293b",
        border: `1px solid ${currentTheme.border}`,
        borderRadius: 16,
        boxShadow: "0 20px 50px rgba(0,0,0,0.35)",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
      onMouseDown={onCodeMouseDown}
      >
        <div className="drag-handle" style={{
          padding: "14px 20px",
          background: theme === "light" ? "#f8fafc" : "rgba(15,23,42,0.6)",
          borderBottom: `1px solid ${currentTheme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "move",
          userSelect: "none"
        }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: currentTheme.text }}>
            Code Submission: {q.title}
          </span>
          <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowCodePopup(false)} style={{ background: "none", border: "none", color: currentTheme.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", padding: 20, gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "var(--sd-slate)", fontWeight: 700, textTransform: "uppercase" }}>
              Language: {qRes.language || "javascript"}
            </span>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#10b981" }}>
              Passed Cases: {qRes.passedCases || 0}/{qRes.totalCases || 0}
            </span>
          </div>

          <div style={{
            flex: 1,
            background: "#0f172a",
            borderRadius: 10,
            padding: 14,
            overflow: "auto",
            display: "flex",
            minHeight: 0
          }}>
            <pre style={{ margin: 0, fontFamily: "SFMono-Regular, Consolas, Monaco, monospace", fontSize: 12, color: "#e2e8f0", tabSize: 2, width: "100%", height: "100%" }}>
              <code>{submittedCode || "// No solution was submitted for this problem."}</code>
            </pre>
          </div>
        </div>
      </div>
    );
  };

  const renderResumePreviewPopup = () => {
    if (!scoresData || !showResumePopup) return null;
    
    const renderResumeTextContent = (text: string) => {
      if (!text) {
        return (
          <div style={{ fontSize: 13, fontStyle: "italic", color: "var(--sd-slate)", textAlign: "center", marginTop: 40 }}>
            No resume text contents uploaded.
          </div>
        );
      }
      const lines = text.split("\n");
      return lines.map((line, index) => {
        const trimmed = line.trim();
        
        // Title/Header (NAME:)
        if (trimmed.startsWith("NAME:")) {
          return (
            <h1 key={index} style={{
              fontSize: 22,
              fontWeight: 800,
              color: theme === "light" ? "#0f172a" : "#f8fafc",
              textAlign: "center",
              margin: "0 0 4px 0",
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              {trimmed.replace("NAME:", "").trim()}
            </h1>
          );
        }
        
        // Contact Info (EMAIL:)
        if (trimmed.startsWith("EMAIL:")) {
          return (
            <div key={index} style={{
              fontSize: 12,
              color: "var(--sd-slate)",
              textAlign: "center",
              marginBottom: 20,
              borderBottom: `2px solid ${theme === "light" ? "#e2e8f0" : "#334155"}`,
              paddingBottom: 16,
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              {trimmed.replace("EMAIL:", "").trim()}
            </div>
          );
        }
        
        // Section Titles (e.g. TECHNICAL SKILLS:, EDUCATION:, etc.)
        const sections = ["EDUCATION:", "TECHNICAL SKILLS:", "PROFESSIONAL EXPERIENCE:", "PROJECTS:", "CERTIFICATIONS:", "EXPERIENCE:"];
        if (sections.some(sec => trimmed.toUpperCase().startsWith(sec))) {
          return (
            <h2 key={index} style={{
              fontSize: 13,
              fontWeight: 700,
              color: theme === "light" ? "#1e40af" : "#60a5fa",
              letterSpacing: "0.5px",
              marginTop: 22,
              marginBottom: 10,
              textTransform: "uppercase",
              borderBottom: `1px solid ${theme === "light" ? "#e2e8f0" : "#334155"}`,
              paddingBottom: 4,
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              {trimmed.replace(":", "")}
            </h2>
          );
        }

        // Bullet Points
        if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          return (
            <div key={index} style={{
              display: "flex",
              gap: 8,
              fontSize: 12.5,
              lineHeight: 1.6,
              color: theme === "light" ? "#334155" : "#cbd5e1",
              paddingLeft: 12,
              marginBottom: 4,
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              <span style={{ color: theme === "light" ? "#3b82f6" : "#60a5fa" }}>•</span>
              <span>{trimmed.substring(1).trim()}</span>
            </div>
          );
        }

        // Numbered Lists / Subheadings (e.g. "1. Software Engineering Intern")
        if (/^\d+\./.test(trimmed)) {
          return (
            <div key={index} style={{
              fontSize: 13,
              fontWeight: 600,
              color: theme === "light" ? "#1e293b" : "#f1f5f9",
              marginTop: 10,
              marginBottom: 4,
              fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
            }}>
              {trimmed}
            </div>
          );
        }

        // Empty Line
        if (trimmed === "") {
          return <div key={index} style={{ height: 6 }} />;
        }

        // Normal paragraph text
        return (
          <p key={index} style={{
            fontSize: 12.5,
            lineHeight: 1.6,
            color: theme === "light" ? "#334155" : "#cbd5e1",
            margin: "0 0 6px 0",
            fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
          }}>
            {trimmed}
          </p>
        );
      });
    };

    return (
      <div style={{
        position: "fixed",
        left: 0,
        top: 0,
        transform: `translate3d(${resumeDragPos.x}px, ${resumeDragPos.y}px, 0)`,
        width: 600,
        height: 650,
        background: theme === "light" ? "#f8fafc" : "#0f172a",
        border: `1px solid ${currentTheme.border}`,
        borderRadius: 16,
        boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        resize: "both",
        minWidth: 400,
        minHeight: 400
      }}
      onMouseDown={onResumeMouseDown}
      >
        {/* Header / Drag Handle */}
        <div className="drag-handle" style={{
          padding: "14px 20px",
          background: theme === "light" ? "#ffffff" : "#1e293b",
          borderBottom: `1px solid ${currentTheme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "move",
          userSelect: "none"
        }}>
          <span style={{ fontSize: 13.5, fontWeight: 800, color: currentTheme.text, display: "flex", alignItems: "center", gap: 6 }}>
            <FileText size={15} color="#d97706" /> Resume Viewer: {scoresData.resumeName || "Resume.pdf"}
          </span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, background: "rgba(217,119,6,0.1)", color: "#d97706", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>VERIFIED PDF</span>
            <button onMouseDown={(e) => e.stopPropagation()} onClick={() => setShowResumePopup(false)} style={{ background: "none", border: "none", color: currentTheme.text, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: 4 }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PDF Reader Toolbar */}
        <div style={{
          padding: "10px 20px",
          background: theme === "light" ? "#f1f5f9" : "rgba(30,41,59,0.5)",
          borderBottom: `1px solid ${currentTheme.border}`,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 11,
          color: "var(--sd-slate)"
        }}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span>Page 1 of 1</span>
            <span style={{ color: "var(--hr-border)" }}>|</span>
            <span>100% Fit</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button disabled style={{ background: "none", border: "none", fontSize: 11, color: "var(--sd-slate)", opacity: 0.5 }}>Print</button>
            <button disabled style={{ background: "none", border: "none", fontSize: 11, color: "var(--sd-slate)", opacity: 0.5 }}>Download</button>
          </div>
        </div>

        {/* PDF Letter Document Page Content */}
        <div style={{
          flex: 1,
          overflowY: scoresData.pdfData ? "hidden" : "auto",
          minHeight: 0,
          padding: scoresData.pdfData ? 0 : "24px 16px",
          background: theme === "light" ? "#e2e8f0" : "#090d16", // PDF viewer backdrop
          display: "flex",
          justifyContent: "center",
          alignItems: scoresData.pdfData ? "stretch" : "flex-start"
        }}>
          {scoresData.pdfData ? (
            <iframe
              src={scoresData.pdfData}
              style={{ width: "100%", height: "100%", border: "none" }}
              title="Resume PDF"
            />
          ) : (
            /* Document Sheet */
            <div style={{
              width: "100%",
              maxWidth: 540,
              background: theme === "light" ? "#ffffff" : "#1e293b",
              border: `1px solid ${theme === "light" ? "#cbd5e1" : "#334155"}`,
              boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
              borderRadius: 8,
              padding: "36px 40px",
              color: theme === "light" ? "#1e293b" : "#f1f5f9",
              display: "flex",
              flexDirection: "column",
              boxSizing: "border-box",
              minHeight: "100%"
            }}>
              {renderResumeTextContent(scoresData.resumeText)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Filter other participants safely using Firebase currentUser UID to support local loopback profiles
  const otherParticipants = participants.filter(p => p.uid !== currentUser?.uid);
  const primaryRemoteUser = pinnedParticipantId
    ? otherParticipants.find(p => p.uid === pinnedParticipantId)
    : otherParticipants[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: currentTheme.bg, color: currentTheme.text, userSelect: "none", overflow: "hidden", fontFamily: "system-ui, sans-serif", transition: "all 0.3s ease" }}>
      {showEndModal && renderEndCallModal()}
      {showMcqDetails && renderMcqDetailsPopup()}
      {showCodingDetails && renderCodingDetailsPopup()}
      {showCodePopup && renderCodeSubmissionPopup()}
      {showResumePopup && renderResumePreviewPopup()}
      <style>{`
        @keyframes pulse-btn {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @keyframes float-up {
          0% { transform: translateY(20px); opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { transform: translateY(-100px); opacity: 0; }
        }
      `}</style>
      
      {/* Top Header Panel */}
      <div style={{ height: 60, borderBottom: `1px solid ${currentTheme.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", background: currentTheme.header, backdropFilter: "blur(8px)", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: 8, background: "rgba(37,99,235,0.15)", color: "var(--sd-blue)" }}>
            <VideoIcon size={16} />
          </div>
          <div>
            <h1 style={{ fontSize: 14, fontWeight: 800, margin: 0, color: currentTheme.text }}>{meeting.role} Interview</h1>
            <p style={{ fontSize: 11, color: "var(--sd-slate)", margin: 0, marginTop: 2 }}>{meeting.companyName} · Host: {meeting.interviewerName}</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {isHost && meeting.studentInLobby && (
            <button
              onClick={handleAdmitStudent}
              style={{
                background: "#f59e0b",
                color: "#000",
                fontSize: 11,
                fontWeight: 800,
                border: "none",
                borderRadius: 6,
                padding: "6px 12px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                animation: "pulse-btn 1.5s infinite"
              }}
            >
              <User size={12} /> Admit {meeting.studentName}
            </button>
          )}

          {/* Theme Selector */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: 8, padding: 3, border: `1px solid ${currentTheme.border}`, marginRight: 8 }}>
            {(["midnight", "obsidian", "cyber", "light"] as const).map(t => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                style={{
                  background: theme === t ? (theme === "light" ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)") : "none",
                  border: "none",
                  color: theme === t ? (theme === "light" ? "#0f172a" : "#fff") : "var(--sd-slate)",
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 8px",
                  borderRadius: 6,
                  cursor: "pointer",
                  textTransform: "capitalize"
                }}
              >
                {t}
              </button>
            ))}
          </div>

          <span className="sd-badge active" style={{ background: "rgba(16,185,129,0.08)", color: "#10b981", fontSize: 10, fontWeight: 800 }}>
            {badgeStatus}
          </span>
          <span style={{ fontSize: 11, color: "var(--sd-slate)", borderLeft: `1px solid ${currentTheme.border}`, paddingLeft: 12, display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={12} /> {meeting.durationMinutes} min Limit
          </span>
        </div>
      </div>

      {/* Main Container */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        
        {/* Left Video Pane */}
        {inLobby ? (
          /* Lobby / Hardware Check Setup Panel */
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40, overflowY: "auto" }}>
            <div className="db-card" style={{ maxWidth: 840, width: "100%", padding: 32, background: currentTheme.card, border: `1px solid ${currentTheme.border}`, borderRadius: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 32 }}>
                
                {/* Hardware preview check */}
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 16, color: currentTheme.text }}>Lobby Camera Check</h2>
                  <div style={{ background: "#020617", borderRadius: 12, position: "relative", overflow: "hidden", aspectRatio: "16/9", display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${currentTheme.border}` }}>
                    {camActive ? (
                      <video ref={localVideoLobbyCallback} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "rgba(255,255,255,0.25)" }}>
                        <VideoOff size={36} />
                        <span style={{ fontSize: 12, marginTop: 8 }}>Camera Turned Off</span>
                      </div>
                    )}
                    <div style={{ position: "absolute", bottom: 12, left: 12, background: "rgba(0,0,0,0.75)", color: "#fff", padding: "4px 8px", borderRadius: 6, fontSize: 10, display: "flex", alignItems: "center", gap: 6 }}>
                      <Camera size={12} /> Live Preview
                    </div>
                  </div>
                  
                  {/* Controls */}
                  <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 16 }}>
                    <button
                      onClick={() => setMicActive(!micActive)}
                      style={{ width: 42, height: 42, borderRadius: "50%", border: "none", background: micActive ? "#2563eb" : "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      aria-label="Toggle Mic"
                    >
                      {micActive ? <Mic size={18} /> : <MicOff size={18} />}
                    </button>
                    <button
                      onClick={() => setCamActive(!camActive)}
                      style={{ width: 42, height: 42, borderRadius: "50%", border: "none", background: camActive ? "#2563eb" : "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                      aria-label="Toggle Camera"
                    >
                      {camActive ? <VideoIcon size={18} /> : <VideoOff size={18} />}
                    </button>
                  </div>
                </div>

                {/* Status & Entry Details */}
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                  <div>
                    <h2 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, color: currentTheme.text }}>Ready to Join?</h2>
                    <p style={{ fontSize: 13, color: "var(--sd-slate)", lineHeight: 1.5, marginBottom: 20 }}>
                      Adjust your device configuration, verify proper lighting, and ensure your microphone functions correctly before stepping in.
                    </p>

                    <div style={{ background: "rgba(255,255,255,0.02)", border: `1px solid ${currentTheme.border}`, borderRadius: 10, padding: 16, marginBottom: 20 }}>
                      <span style={{ fontSize: 11, color: "var(--sd-slate)", fontWeight: 700, display: "block", marginBottom: 8, textTransform: "uppercase" }}>Microphone Monitor</span>
                      <div style={{ height: 6, width: "100%", background: "rgba(255,255,255,0.08)", borderRadius: 8, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: micActive ? `${micLevel}%` : "0%", background: "#2563eb", transition: "width 0.1s ease" }} />
                      </div>
                    </div>
                  </div>

                  {/* Access Actions */}
                  <div>
                    {isHost ? (
                      /* HR Host controls */
                      <div>
                        {meeting.studentInLobby ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", padding: "10px 14px", background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 8 }}>
                              <AlertCircle size={14} color="#f59e0b" style={{ flexShrink: 0 }} />
                              <span style={{ fontSize: 12, color: "#f59e0b", fontWeight: 600 }}>Candidate has arrived in the waiting room!</span>
                            </div>
                            <button onClick={handleAdmitStudent} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 24px", borderRadius: 10 }}>
                              <Play size={12} fill="currentColor" style={{ marginRight: 6 }} /> Admit & Start Interview
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                            <button onClick={handleJoinCall} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 24px", borderRadius: 10 }}>
                              <Play size={12} fill="currentColor" style={{ marginRight: 6 }} /> Start Session (As Host)
                            </button>
                            <span style={{ fontSize: 11.5, color: "var(--sd-slate)", textAlign: "center" }}>Waiting for the candidate to step into the lobby.</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Candidate user controls */
                      <div>
                        {meeting.studentInLobby ? (
                          <div style={{ textAlign: "center", padding: 16, background: "rgba(255,255,255,0.02)", borderRadius: 10, border: "1px dashed rgba(255,255,255,0.08)" }}>
                            <div className="auth-loading-spinner" style={{ margin: "0 auto 12px auto", width: 20, height: 20 }} />
                            <span style={{ fontSize: 13, color: "var(--sd-slate)", fontWeight: 600 }}>In Waiting Room...</span>
                            <p style={{ fontSize: 11, color: "var(--sd-slate)", margin: "4px 0 0 0" }}>Host has been notified. Please hold on.</p>
                          </div>
                        ) : (
                          <button onClick={handleEnterLobby} className="sd-btn sd-btn-primary" style={{ width: "100%", justifyContent: "center", padding: "12px 24px", borderRadius: 10 }}>
                            Join waiting room
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            </div>
          </div>
        ) : (
          /* Active Fullscreen Zoom-style Call Layout workspace */
          <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: 20, gap: 16, minWidth: 0 }}>
            <div style={{ flex: 1, display: "flex", gap: 16, minHeight: 0 }}>
              
              {/* Left Main Large Maximized Screen */}
              <div style={{ flex: 1, background: "#020617", borderRadius: 16, border: `1px solid ${currentTheme.border}`, overflow: "hidden", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <video
                  ref={remoteVideoCallback}
                  autoPlay
                  playsInline
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: remoteConnected ? "block" : "none" }}
                />
                {!remoteConnected && (
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: 20 }}>
                    <div style={{ width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, position: "relative" }}>
                      <User size={42} color="var(--sd-slate)" />
                      <div style={{ position: "absolute", bottom: 4, right: 4, width: 20, height: 20, borderRadius: "50%", background: "#ef4444", border: "3px solid #020617" }} />
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 800, color: "#fff", display: "block" }}>
                      {primaryRemoteUser?.name || (isHost ? meeting.studentName : meeting.interviewerName)}
                    </span>
                    <span style={{ fontSize: 12, color: "var(--sd-slate)", marginTop: 6, display: "block" }}>
                      Waiting for stream connection...
                    </span>
                  </div>
              )}

                {/* Overlaid raised hand icon for remote participant */}
                {primaryRemoteUser?.handRaised && (
                  <div style={{ position: "absolute", top: 16, left: 16, background: "#eab308", color: "#000", padding: "8px 12px", borderRadius: 8, display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 800, boxShadow: "0 4px 12px rgba(234,179,8,0.3)" }}>
                    <Hand size={14} fill="currentColor" /> Hand Raised
                  </div>
                )}

                {/* Floating Emoji Reactions Overlay */}
                <div style={{ position: "absolute", bottom: 80, left: 32, display: "flex", flexDirection: "column", gap: 10, pointerEvents: "none", zIndex: 4 }}>
                  {localReactions.map((react) => (
                    <div key={react.id} style={{ display: "flex", alignItems: "center", gap: 8, background: "rgba(0,0,0,0.75)", padding: "6px 12px", borderRadius: 20, fontSize: 13, border: "1px solid rgba(255,255,255,0.08)", animation: "float-up 4s forwards" }}>
                      <span>{react.emoji}</span>
                      <span style={{ color: "#cbd5e1", fontSize: 10.5 }}>{react.sender}</span>
                    </div>
                  ))}
                </div>

                {/* Bottom Left Name Badge */}
                <div style={{ position: "absolute", bottom: 16, left: 16, background: "rgba(0,0,0,0.65)", padding: "6px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                  <User size={13} color="var(--sd-blue)" />
                  {primaryRemoteUser?.name || (isHost ? `Candidate (${meeting.studentName})` : `Host (${meeting.interviewerName})`)}
                </div>

                {/* Bottom Right Small Picture-in-Picture Local Screen */}
                <div style={{ position: "absolute", bottom: 16, right: 16, width: 180, height: 110, background: "#020617", borderRadius: 10, border: "2px solid rgba(255,255,255,0.15)", overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 3 }}>
                  {(camActive || screenShareActive) ? (
                    <video ref={localVideoPipCallback} autoPlay playsInline muted style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleX(-1)" }} />
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", color: "rgba(255,255,255,0.25)" }}>
                      <VideoOff size={20} />
                      <span style={{ fontSize: 9, marginTop: 4 }}>Camera Off</span>
                    </div>
                  )}
                  <div style={{ position: "absolute", bottom: 6, left: 6, background: "rgba(0,0,0,0.75)", padding: "2px 6px", borderRadius: 4, fontSize: 9, fontWeight: 600 }}>
                    You {handRaised && "✋"} {screenShareActive && "🖥️"}
                  </div>
                </div>

              </div>

              {/* Right Side Column for remaining participants if more than 1 remote user exists */}
              {otherParticipants.length > 1 && (
                <div style={{ width: 140, display: "flex", flexDirection: "column", gap: 12, overflowY: "auto", paddingRight: 4, flexShrink: 0 }}>
                  {otherParticipants.map((p) => {
                    const isPinned = pinnedParticipantId === p.uid;
                    return (
                      <div
                        key={p.uid}
                        onClick={() => setPinnedParticipantId(p.uid)}
                        style={{
                          height: 90, background: "#020617", borderRadius: 10, border: isPinned ? "2px solid #2563eb" : `1px solid ${currentTheme.border}`,
                          cursor: "pointer", position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center"
                        }}
                      >
                        <User size={20} color="var(--sd-slate)" />
                        <div style={{ position: "absolute", bottom: 4, left: 4, right: 4, background: "rgba(0,0,0,0.7)", padding: "2px 4px", borderRadius: 4, fontSize: 8.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {p.name} {p.handRaised && "✋"}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

            {/* Bottom Toolbar Control Panel */}
            <div style={{ display: "flex", justifyContent: "center", position: "relative" }}>
              
              {/* Floating Reactions Selection Menu */}
              {showReactionsMenu && (
                <div style={{ position: "absolute", bottom: 68, display: "flex", gap: 10, background: "rgba(15,23,42,0.9)", border: `1px solid ${currentTheme.border}`, padding: "8px 14px", borderRadius: 12, backdropFilter: "blur(12px)", boxShadow: "0 8px 32px rgba(0,0,0,0.4)", zIndex: 6 }}>
                  {["👏", "❤️", "👍", "😂", "😮", "🎉"].map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => handleSendReaction(emoji)}
                      style={{ fontSize: 18, background: "none", border: "none", cursor: "pointer", transition: "transform 0.1s ease" }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.2)"}
                      onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: 12, background: "rgba(15,23,42,0.85)", border: `1px solid ${currentTheme.border}`, padding: "10px 20px", borderRadius: 16, backdropFilter: "blur(12px)" }}>
                <button
                  onClick={() => setMicActive(!micActive)}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: micActive ? "rgba(255,255,255,0.08)" : "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  title={micActive ? "Mute Mic" : "Unmute Mic"}
                >
                  {micActive ? <Mic size={18} /> : <MicOff size={18} />}
                </button>
                
                <button
                  onClick={() => setCamActive(!camActive)}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: camActive ? "rgba(255,255,255,0.08)" : "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  title={camActive ? "Stop Camera" : "Start Camera"}
                >
                  {camActive ? <VideoIcon size={18} /> : <VideoOff size={18} />}
                </button>

                <button
                  onClick={handleToggleScreenShare}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: screenShareActive ? "#10b981" : "rgba(255,255,255,0.08)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  title="Share Screen"
                >
                  <Monitor size={18} />
                </button>

                {/* Raise Hand Toggle */}
                <button
                  onClick={() => setHandRaised(!handRaised)}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: handRaised ? "#eab308" : "rgba(255,255,255,0.08)", color: handRaised ? "#000" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 0.2s" }}
                  title="Raise Hand"
                >
                  <Hand size={18} fill={handRaised ? "currentColor" : "none"} />
                </button>

                {/* Reactions trigger */}
                <button
                  onClick={() => setShowReactionsMenu(!showReactionsMenu)}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: showReactionsMenu ? "rgba(255,255,255,0.15)" : "rgba(255,255,255,0.08)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  title="Reactions"
                >
                  <Smile size={18} />
                </button>

                {/* Candidate Scores toggle button (HR only) */}
                {isHost && (
                  <button
                    onClick={handleToggleScorePanel}
                    style={{
                      padding: "0 14px",
                      height: 44,
                      borderRadius: 10,
                      border: "none",
                      background: showScorePanel ? "#2563eb" : "rgba(255,255,255,0.08)",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      cursor: "pointer",
                      fontWeight: 600,
                      fontSize: 13
                    }}
                    title="Candidate Scores"
                  >
                    <FileText size={18} />
                    <span>Score</span>
                  </button>
                )}

                {/* Participants count trigger */}
                <button
                  onClick={() => setShowParticipantsList(!showParticipantsList)}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: showParticipantsList ? "#2563eb" : "rgba(255,255,255,0.08)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", position: "relative" }}
                  title="Participants"
                >
                  <Users size={18} />
                  <span style={{ position: "absolute", top: -4, right: -4, background: "#2563eb", fontSize: 9, fontWeight: 800, padding: "2px 5px", borderRadius: 10 }}>
                    {participants.length}
                  </span>
                </button>

                <button
                  onClick={handleEndCall}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "none", background: "#ef4444", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
                  title="End Session"
                >
                  <PhoneOff size={18} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Right Sidebar panel */}
        <div style={{ width: 360, borderLeft: `1px solid ${currentTheme.border}`, display: "flex", flexDirection: "column", background: currentTheme.card, position: "relative" }}>
          
          {/* Active Participants Overlay List Drawer */}
          {showParticipantsList && (
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: currentTheme.bg, zIndex: 5, padding: 18, display: "flex", flexDirection: "column", borderLeft: `1px solid ${currentTheme.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 800, margin: 0, display: "flex", alignItems: "center", gap: 6, color: currentTheme.text }}><Users size={16} /> Participants ({participants.length})</h3>
                <button onClick={() => setShowParticipantsList(false)} style={{ background: "none", border: "none", color: "var(--sd-slate)", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Close</button>
              </div>
              <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12 }}>
                {participants.map((p) => (
                  <div key={p.uid} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: theme === "light" ? "#fff" : "rgba(255,255,255,0.02)", borderRadius: 8, border: `1px solid ${currentTheme.border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", background: p.role === "hr" ? "rgba(37,99,235,0.15)" : "rgba(16,185,129,0.15)", color: p.role === "hr" ? "var(--sd-blue)" : "var(--sd-green)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800 }}>
                        {p.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span style={{ fontSize: 12, fontWeight: 700, display: "block", color: currentTheme.text }}>{p.name} {p.uid === currentUser?.uid && "(You)"}</span>
                        <span style={{ fontSize: 10, color: "var(--sd-slate)", textTransform: "uppercase" }}>{p.role}</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      {p.handRaised && <span title="Hand Raised"><Hand size={13} color="#eab308" fill="currentColor" /></span>}
                      {p.micOn ? <Mic size={13} color="#10b981" /> : <MicOff size={13} color="#ef4444" />}
                      {p.camOn ? <VideoIcon size={13} color="#10b981" /> : <VideoOff size={13} color="#ef4444" />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Candidate Scores Overlay List Drawer */}
          {showScorePanel && isHost && (
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: currentTheme.bg, zIndex: 5, padding: 18, display: "flex", flexDirection: "column", borderLeft: `1px solid ${currentTheme.border}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <h3 style={{ fontSize: 14, fontWeight: 800, margin: 0, display: "flex", alignItems: "center", gap: 6, color: currentTheme.text }}><FileText size={16} /> Candidate Scores</h3>
                <button onClick={() => setShowScorePanel(false)} style={{ background: "none", border: "none", color: "var(--sd-slate)", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>Close</button>
              </div>
              
              {scoresLoading ? (
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--sd-slate)", fontSize: 12 }}>
                  Loading scores...
                </div>
              ) : !scoresData ? (
                <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--sd-slate)", fontSize: 12 }}>
                  No score data found for this candidate.
                </div>
              ) : (
                <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Round 1 MCQ Card */}
                  <div style={{ background: theme === "light" ? "#fff" : "rgba(255,255,255,0.02)", padding: 16, borderRadius: 12, border: `1px solid ${currentTheme.border}`, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: currentTheme.text }}>Round 1 – MCQ</span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#2563eb", padding: "4px 8px", background: "rgba(37,99,235,0.08)", borderRadius: 6 }}>
                        {scoresData.mcqScore !== null && scoresData.mcqScore !== undefined ? `${scoresData.mcqScore}%` : "Pending"}
                      </span>
                    </div>
                    {scoresData.mcqSubmission ? (
                      <>
                        <div style={{ fontSize: 11.5, color: "var(--sd-slate)" }}>
                          Score: <strong>{scoresData.mcqSubmission.score}</strong> / {scoresData.mcqSubmission.maxScore} (Passed: {scoresData.mcqSubmission.passed ? "Yes" : "No"})
                        </div>
                        <button
                          onClick={() => setShowMcqDetails(true)}
                          style={{ padding: "8px 12px", border: "none", background: "#2563eb", color: "#fff", borderRadius: 8, fontSize: 11.5, fontWeight: 700, cursor: "pointer", transition: "background 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#1d4ed8"}
                          onMouseLeave={e => e.currentTarget.style.background = "#2563eb"}
                        >
                          View Questions
                        </button>
                      </>
                    ) : (
                      <div style={{ fontSize: 11.5, color: "var(--sd-slate)", fontStyle: "italic" }}>
                        Candidate has not submitted the MCQ assessment.
                      </div>
                    )}
                  </div>

                  {/* Round 2 Coding Card */}
                  <div style={{ background: theme === "light" ? "#fff" : "rgba(255,255,255,0.02)", padding: 16, borderRadius: 12, border: `1px solid ${currentTheme.border}`, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: currentTheme.text }}>Round 2 – Coding</span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "#10b981", padding: "4px 8px", background: "rgba(16,185,129,0.08)", borderRadius: 6 }}>
                        {scoresData.codingScore !== null && scoresData.codingScore !== undefined ? `${scoresData.codingScore}%` : "Pending"}
                      </span>
                    </div>
                    {scoresData.codingSubmission ? (
                      <>
                        <div style={{ fontSize: 11.5, color: "var(--sd-slate)" }}>
                          Score: <strong>{scoresData.codingSubmission.score}</strong> / {scoresData.codingSubmission.maxScore} (Passed: {scoresData.codingSubmission.passed ? "Yes" : "No"})
                        </div>
                        <button
                          onClick={() => setShowCodingDetails(true)}
                          style={{ padding: "8px 12px", border: "none", background: "#10b981", color: "#fff", borderRadius: 8, fontSize: 11.5, fontWeight: 700, cursor: "pointer", transition: "background 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#059669"}
                          onMouseLeave={e => e.currentTarget.style.background = "#10b981"}
                        >
                          View Problems
                        </button>
                      </>
                    ) : (
                      <div style={{ fontSize: 11.5, color: "var(--sd-slate)", fontStyle: "italic" }}>
                        Candidate has not submitted the coding assessment.
                      </div>
                    )}
                  </div>

                  {/* Candidate Resume Card */}
                  <div style={{ background: theme === "light" ? "#fff" : "rgba(255,255,255,0.02)", padding: 16, borderRadius: 12, border: `1px solid ${currentTheme.border}`, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: currentTheme.text, display: "flex", alignItems: "center", gap: 6 }}>
                        <FileText size={14} color="#d97706" /> Candidate Resume
                      </span>
                      {scoresData.resumeName && (
                        <span style={{ fontSize: 11, fontWeight: 700, color: "#d97706", padding: "2px 6px", background: "rgba(217,119,6,0.08)", borderRadius: 4 }}>
                          Uploaded
                        </span>
                      )}
                    </div>
                    {scoresData.resumeName ? (
                      <>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: currentTheme.text }}>
                            {scoresData.resumeName}
                          </div>
                          <button
                            onClick={() => setShowResumePopup(true)}
                            style={{ padding: "6px 12px", border: "none", background: "#d97706", color: "#fff", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "background 0.15s", display: "flex", alignItems: "center", gap: 4 }}
                            onMouseEnter={e => e.currentTarget.style.background = "#b45309"}
                            onMouseLeave={e => e.currentTarget.style.background = "#d97706"}
                          >
                            <FileText size={12} /> View PDF Preview
                          </button>
                        </div>
                        {scoresData.resumeText ? (
                          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                            <div style={{ fontSize: 11, color: "var(--sd-slate)", fontWeight: 600 }}>Resume Content:</div>
                            <pre style={{
                              fontSize: 11,
                              background: theme === "light" ? "rgba(15,23,42,0.03)" : "rgba(255,255,255,0.03)",
                              padding: 10,
                              borderRadius: 8,
                              maxHeight: 180,
                              overflowY: "auto",
                              whiteSpace: "pre-wrap",
                              fontFamily: "monospace",
                              margin: 0,
                              border: `1px solid ${currentTheme.border}`,
                              color: currentTheme.text
                            }}>
                              {scoresData.resumeText}
                            </pre>
                          </div>
                        ) : (
                          <div style={{ fontSize: 11.5, color: "var(--sd-slate)", fontStyle: "italic" }}>
                            No text preview available.
                          </div>
                        )}
                      </>
                    ) : (
                      <div style={{ fontSize: 11.5, color: "var(--sd-slate)", fontStyle: "italic" }}>
                        No resume uploaded by candidate.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Sidebar Tabs */}
          <div style={{ display: "flex", borderBottom: `1px solid ${currentTheme.border}`, height: 48, flexShrink: 0 }}>
            <button
              onClick={() => setActiveTab("chat")}
              style={{
                flex: 1, border: "none", background: activeTab === "chat" ? "rgba(255,255,255,0.04)" : "none",
                borderBottom: activeTab === "chat" ? "2px solid #2563eb" : "none",
                color: activeTab === "chat" ? currentTheme.text : "var(--sd-slate)",
                fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6
              }}
            >
              <MessageSquare size={14} /> Live Chat
            </button>
            <button
              onClick={() => setActiveTab("notes")}
              style={{
                flex: 1, border: "none", background: activeTab === "notes" ? "rgba(255,255,255,0.04)" : "none",
                borderBottom: activeTab === "notes" ? "2px solid #2563eb" : "none",
                color: activeTab === "notes" ? currentTheme.text : "var(--sd-slate)",
                fontSize: 12.5, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6
              }}
            >
              <FileText size={14} /> {isHost ? "Evaluation Notes" : "Interview Guide"}
            </button>
          </div>

          {/* Tab Content */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: 0, padding: 18 }}>
            
            {activeTab === "chat" ? (
              <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                {/* Chat Message Scroll */}
                <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, marginBottom: 12, paddingRight: 4 }}>
                  {chatMessages.length === 0 ? (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--sd-slate)", fontSize: 12, textAlign: "center", padding: 20 }}>
                      No messages yet. Send a greeting to begin.
                    </div>
                  ) : (
                    chatMessages.map((msg, index) => {
                      const isMe = msg.sender.includes("Host") ? isHost : !isHost;
                      return (
                        <div key={index} style={{ alignSelf: isMe ? "flex-end" : "flex-start", maxWidth: "80%" }}>
                          <span style={{ fontSize: 10, color: "var(--sd-slate)", display: "block", marginBottom: 2, textAlign: isMe ? "right" : "left" }}>
                            {msg.sender}
                          </span>
                          <div style={{
                            padding: "8px 12px", borderRadius: 10, fontSize: 12.5, lineHeight: 1.5,
                            background: isMe ? "#2563eb" : (theme === "light" ? "#e2e8f0" : "rgba(255,255,255,0.06)"),
                            color: isMe ? "#fff" : (theme === "light" ? "#0f172a" : "#fff"), wordBreak: "break-word"
                          }}>
                            {msg.text}
                          </div>
                          <span style={{ fontSize: 9, color: "var(--sd-slate)", display: "block", marginTop: 2, textAlign: isMe ? "right" : "left" }}>
                            {msg.time}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Text Form */}
                <form onSubmit={handleSendMessage} style={{ display: "flex", gap: 8, borderTop: `1px solid ${currentTheme.border}`, paddingTop: 12 }}>
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type message..."
                    style={{
                      flex: 1,
                      background: theme === "light" ? "#fff" : "rgba(255,255,255,0.04)",
                      border: `1px solid ${currentTheme.border}`,
                      borderRadius: 8,
                      padding: "8px 12px",
                      fontSize: 12.5,
                      color: theme === "light" ? "#0f172a" : "#fff",
                      outline: "none"
                    }}
                  />
                  <button type="submit" className="sd-btn sd-btn-primary sd-btn-sm" style={{ padding: "8px 14px", height: "auto" }}>
                    <Send size={13} />
                  </button>
                </form>
              </div>
            ) : (
              /* Notes / Guide View */
              <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                {isHost ? (
                  <div style={{ display: "flex", flexDirection: "column", height: "100%", gap: 12 }}>
                    <span style={{ fontSize: 11, color: "var(--sd-slate)", fontWeight: 700, textTransform: "uppercase" }}>Evaluation Notes</span>
                    <textarea
                      value={evaluationNotes}
                      onChange={(e) => setEvaluationNotes(e.target.value)}
                      placeholder="Write ratings, technical competence evaluation, behavioral responses notes here..."
                      style={{
                        flex: 1,
                        width: "100%",
                        background: theme === "light" ? "#fff" : "rgba(255,255,255,0.04)",
                        border: `1px solid ${currentTheme.border}`,
                        borderRadius: 8,
                        padding: 12,
                        fontSize: 12.5,
                        color: theme === "light" ? "#0f172a" : "#fff",
                        resize: "none",
                        outline: "none",
                        lineHeight: 1.6
                      }}
                    />
                    <button onClick={handleSaveNotes} className="sd-btn sd-btn-primary sd-btn-sm" style={{ width: "100%", justifyContent: "center" }}>
                      Save Notes
                    </button>
                  </div>
                ) : (
                  <div style={{ color: "var(--sd-slate)", fontSize: 12.5, lineHeight: 1.6 }}>
                    <h3 style={{ color: currentTheme.text, fontSize: 14, fontWeight: 700, margin: "0 0 10px 0" }}>Interview Candidate Guidelines</h3>
                    <ul style={{ paddingLeft: 16, margin: "0 0 16px 0", display: "flex", flexDirection: "column", gap: 8 }}>
                      <li>Maintain eye contact by looking directly at the camera feed.</li>
                      <li>Express your engineering reasoning out loud when handling technical reviews.</li>
                      <li>Use the STAR system (Situation, Task, Action, Result) for situational questions.</li>
                      <li>Ensure a quiet, noise-free environment to maintain audio clearance.</li>
                    </ul>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}
