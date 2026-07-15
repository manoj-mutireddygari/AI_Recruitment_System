import { useState, useEffect } from "react";
import { Bot, FileText, Code, MessageSquare, ShieldAlert, Zap, Cpu, Key, Activity, Save } from "lucide-react";
import "../../styles/admin.css";
import { apiClient } from "../../services/api.service";

type AITab = "models" | "scoring" | "prompts" | "limits" | "status";

interface AIModule {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  iconBg: string;
  iconColor: string;
  enabled: boolean;
}

const AI_MODULES: AIModule[] = [
  { id: "resume",    name: "Resume Screening",            description: "AI analyses uploaded resumes and ranks candidates based on job requirements.",  icon: FileText,     iconBg: "rgba(37,99,235,0.1)",  iconColor: "#2563eb", enabled: false },
  { id: "mcq",       name: "MCQ Generation",              description: "Automatically generates multiple-choice questions based on job role and level.", icon: MessageSquare, iconBg: "rgba(124,58,237,0.1)", iconColor: "#7c3aed", enabled: false },
  { id: "coding",    name: "Coding Challenge Generation", description: "AI generates coding problems calibrated to the role's required tech stack.",    icon: Code,         iconBg: "rgba(5,150,105,0.1)",  iconColor: "#059669", enabled: false },
  { id: "interview", name: "Interview Question Gen",      description: "Generates role-specific interview questions for live sessions.",                 icon: Bot,          iconBg: "rgba(217,119,6,0.1)",  iconColor: "#d97706", enabled: false },
  { id: "bias",      name: "Bias Detection",              description: "Flags potentially biased job descriptions, questions, or screening criteria.",   icon: ShieldAlert,  iconBg: "rgba(220,38,38,0.08)", iconColor: "#dc2626", enabled: false },
];

export default function AIConfiguration() {
  const [tab, setTab] = useState<AITab>("models");
  const [modules, setModules] = useState<AIModule[]>(AI_MODULES);
  
  // Settings values fetched from Firestore config
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  // Tab 1: Models
  const [selectedModel, setSelectedModel] = useState("gpt-4o");
  const [fallbackModel, setFallbackModel] = useState("gpt-3.5-turbo");
  const [maxTokens, setMaxTokens] = useState(4096);

  // Tab 2: Scoring
  const [threshold, setThreshold] = useState(70);
  const [mcqCutoff, setMcqCutoff] = useState(60);
  const [biasThreshold, setBiasThreshold] = useState(60);

  // Tab 3: Prompts
  const [resumePrompt, setResumePrompt] = useState("");
  const [mcqPrompt, setMcqPrompt] = useState("");
  const [codingPrompt, setCodingPrompt] = useState("");
  const [interviewPrompt, setInterviewPrompt] = useState("");
  const [biasPrompt, setBiasPrompt] = useState("");

  // Tab 4: Limits
  const [limitResume, setLimitResume] = useState(500);
  const [limitMcq, setLimitMcq] = useState(1000);
  const [limitCoding, setLimitCoding] = useState(500);
  const [limitInterview, setLimitInterview] = useState(300);
  const [limitBias, setLimitBias] = useState(2000);
  const [limitTokens, setLimitTokens] = useState(5000000);
  const [overageBehavior, setOverageBehavior] = useState("Block requests and notify admin");

  // API Keys
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [smtpUser, setSmtpUser] = useState("");
  const [smtpPass, setSmtpPass] = useState("");

  const loadConfig = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get("/admin/config");
      const data     = response.data.data;

      setSelectedModel(data.selectedModel || "gpt-4o");
      setFallbackModel(data.fallbackModel || "gpt-3.5-turbo");
      setMaxTokens(data.maxTokens || 4096);

      setThreshold(data.threshold || 70);
      setMcqCutoff(data.mcqCutoff || 60);
      setBiasThreshold(data.biasThreshold || 60);

      setResumePrompt(data.resumePrompt || "");
      setMcqPrompt(data.mcqPrompt || "");
      setCodingPrompt(data.codingPrompt || "");
      setInterviewPrompt(data.interviewPrompt || "");
      setBiasPrompt(data.biasPrompt || "");

      setLimitResume(data.limitResume ?? 500);
      setLimitMcq(data.limitMcq ?? 1000);
      setLimitCoding(data.limitCoding ?? 500);
      setLimitInterview(data.limitInterview ?? 300);
      setLimitBias(data.limitBias ?? 2000);
      setLimitTokens(data.limitTokens ?? 5000000);
      setOverageBehavior(data.overageBehavior || "Block requests and notify admin");

      setOpenaiKey(data.openaiKey || "");
      setGeminiKey(data.geminiKey || "");
      setSmtpUser(data.smtpUser || "");
      setSmtpPass(data.smtpPass || "");

      // Toggle modules based on configuration flags if stored
      setModules(prev => prev.map(m => ({
        ...m,
        enabled: data[`module_${m.id}`] ?? false
      })));
    } catch (err) {
      console.error("Failed to load AI configuration settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const toggleModule = (id: string) => {
    setModules(prev => prev.map(m => m.id === id ? { ...m, enabled: !m.enabled } : m));
  };

  const handleSaveConfig = async () => {
    setSaving(true);
    setSaveStatus("");
    try {
      const payload: any = {
        selectedModel,
        fallbackModel,
        maxTokens,
        threshold,
        mcqCutoff,
        biasThreshold,
        resumePrompt,
        mcqPrompt,
        codingPrompt,
        interviewPrompt,
        biasPrompt,
        limitResume,
        limitMcq,
        limitCoding,
        limitInterview,
        limitBias,
        limitTokens,
        overageBehavior,
        openaiKey,
        geminiKey,
        smtpUser,
        smtpPass
      };
      modules.forEach(m => {
        payload[`module_${m.id}`] = m.enabled;
      });

      await apiClient.post("/admin/config", payload);
      setSaveStatus("AI Configuration saved successfully!");
      setTimeout(() => setSaveStatus(""), 4000);
    } catch (err: any) {
      console.error(err);
      setSaveStatus(err.response?.data?.error?.message || "Failed to save AI configuration settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">AI Configuration</h1>
          <p className="admin-page-subtitle">Control AI modules, model selection, scoring thresholds, prompts, and API connectivity.</p>
        </div>
        {saveStatus && (
          <span style={{ fontSize: 12, color: saveStatus.includes("Failed") ? "#dc2626" : "#059669", fontWeight: 600, marginRight: 16 }}>
            {saveStatus}
          </span>
        )}
        <button className="admin-btn admin-btn-primary" id="save-ai-config-btn" onClick={handleSaveConfig} disabled={saving || loading}>
          <Save size={14} /> {saving ? "Saving..." : "Save Configuration"}
        </button>
      </div>

      {/* Tabs */}
      <div className="admin-tab-bar">
        {[
          { key: "models" as AITab, label: "AI Modules" },
          { key: "scoring" as AITab, label: "Scoring Thresholds" },
          { key: "prompts" as AITab, label: "Prompt Configuration" },
          { key: "limits" as AITab, label: "Rate Limits" },
          { key: "status" as AITab, label: "API Status" },
        ].map(t => (
          <button key={t.key} className={`admin-tab ${tab === t.key ? "is-active" : ""}`} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="admin-card" style={{ padding: 40, textAlign: "center" }}>
          <div className="admin-spinner" style={{ margin: "auto", marginBottom: 12 }} />
          <p style={{ color: "var(--admin-slate)", fontSize: 13 }}>Retrieving AI Configuration variables...</p>
        </div>
      ) : (
        <>
          {/* AI Modules Tab */}
          {tab === "models" && (
            <div>
              {/* Model Selection */}
              <div className="admin-card" style={{ marginBottom: 20 }}>
                <div className="admin-card-title">Language Model</div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                  <div className="admin-form-group" style={{ flex: 1, minWidth: 200 }}>
                    <label className="admin-form-label">Primary Model</label>
                    <select className="admin-select" value={selectedModel} onChange={e => setSelectedModel(e.target.value)} id="ai-primary-model" style={{ width: "100%" }}>
                      <option value="gpt-4o">GPT-4o (OpenAI)</option>
                      <option value="gpt-4">GPT-4 (OpenAI)</option>
                      <option value="gpt-3.5-turbo">GPT-3.5 Turbo (OpenAI)</option>
                      <option value="claude-3-sonnet">Claude 3 Sonnet (Anthropic)</option>
                      <option value="claude-3-haiku">Claude 3 Haiku (Anthropic)</option>
                      <option value="gemini-pro">Gemini Pro (Google)</option>
                    </select>
                  </div>
                  <div className="admin-form-group" style={{ flex: 1, minWidth: 200 }}>
                    <label className="admin-form-label">Fallback Model</label>
                    <select className="admin-select" value={fallbackModel} onChange={e => setFallbackModel(e.target.value)} id="ai-fallback-model" style={{ width: "100%" }}>
                      <option value="gpt-3.5-turbo">GPT-3.5 Turbo (OpenAI)</option>
                      <option value="claude-3-haiku">Claude 3 Haiku (Anthropic)</option>
                    </select>
                  </div>
                  <div className="admin-form-group" style={{ flex: 1, minWidth: 160 }}>
                    <label className="admin-form-label">Max Tokens / Request</label>
                    <input className="admin-input" type="number" value={maxTokens} onChange={e => setMaxTokens(Number(e.target.value))} id="ai-max-tokens" />
                  </div>
                </div>
              </div>

              {/* Module Toggles */}
              <div className="admin-flex-col">
                {modules.map(m => {
                  const Icon = m.icon;
                  return (
                    <div key={m.id} className="admin-ai-module">
                      <div className="admin-ai-module-icon" style={{ background: m.iconBg }}>
                        <Icon size={18} color={m.iconColor} />
                      </div>
                      <div className="admin-ai-module-body">
                        <div className="admin-ai-module-name">{m.name}</div>
                        <div className="admin-ai-module-desc">{m.description}</div>
                        <div className="admin-ai-module-actions">
                          <span className={`status-badge ${m.enabled ? "active" : "inactive"}`}>
                            {m.enabled ? "Enabled" : "Disabled"}
                          </span>
                        </div>
                      </div>
                      <div className="admin-ai-module-toggle">
                        <label className="admin-toggle">
                          <input type="checkbox" checked={m.enabled} onChange={() => toggleModule(m.id)} id={`toggle-${m.id}`} />
                          <span className="admin-toggle-track" />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Scoring Thresholds Tab */}
          {tab === "scoring" && (
            <div className="admin-flex-col" style={{ gap: 20 }}>
              <div className="admin-card">
                <div className="admin-card-title">Resume Screening Threshold</div>
                <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 16, lineHeight: 1.6 }}>
                  Minimum AI confidence score for a resume to pass automated screening. Candidates below this threshold will be flagged for manual review.
                </p>
                <div className="admin-form-group">
                  <label className="admin-form-label">Pass Score: <strong>{threshold}%</strong></label>
                  <input type="range" className="admin-slider" min={40} max={95} value={threshold} onChange={e => setThreshold(Number(e.target.value))} id="resume-threshold-slider" />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--admin-slate)", marginTop: 4 }}>
                    <span>40% (Lenient)</span>
                    <span>95% (Strict)</span>
                  </div>
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-title">MCQ Assessment Cutoff</div>
                <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 16, lineHeight: 1.6 }}>
                  Minimum MCQ score for a candidate to advance to the coding challenge round.
                </p>
                <div className="admin-form-group">
                  <label className="admin-form-label">Cutoff Score: <strong>{mcqCutoff}%</strong></label>
                  <input type="range" className="admin-slider" min={30} max={90} value={mcqCutoff} onChange={e => setMcqCutoff(Number(e.target.value))} id="mcq-cutoff-slider" />
                </div>
              </div>

              <div className="admin-card">
                <div className="admin-card-title">Bias Detection Sensitivity</div>
                <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 16, lineHeight: 1.6 }}>
                  How aggressively the AI flags potentially biased content. Higher values increase sensitivity but may produce more false positives.
                </p>
                <div className="admin-form-group">
                  <label className="admin-form-label">Sensitivity: <strong>{biasThreshold}%</strong></label>
                  <input type="range" className="admin-slider" min={20} max={100} value={biasThreshold} onChange={e => setBiasThreshold(Number(e.target.value))} id="bias-threshold-slider" />
                </div>
              </div>
            </div>
          )}

          {/* Prompts Tab */}
          {tab === "prompts" && (
            <div className="admin-flex-col" style={{ gap: 20 }}>
              {[
                { id: "resume-prompt",    label: "Resume Screening System Prompt", value: resumePrompt, setter: setResumePrompt, placeholder: "You are an expert recruitment AI..." },
                { id: "mcq-prompt",       label: "MCQ Generation System Prompt", value: mcqPrompt, setter: setMcqPrompt, placeholder: "Generate {count} multiple-choice questions..." },
                { id: "coding-prompt",    label: "Coding Challenge Generation Prompt", value: codingPrompt, setter: setCodingPrompt, placeholder: "Create a {difficulty} coding problem..." },
                { id: "interview-prompt", label: "Interview Question Generation Prompt", value: interviewPrompt, setter: setInterviewPrompt, placeholder: "Generate {count} behavioral interview questions..." },
                { id: "bias-prompt",      label: "Bias Detection Analysis Prompt", value: biasPrompt, setter: setBiasPrompt, placeholder: "Analyze the following content for bias..." },
              ].map(p => (
                <div key={p.id} className="admin-card">
                  <div className="admin-card-title">{p.label}</div>
                  <textarea
                    className="admin-textarea"
                    placeholder={p.placeholder}
                    value={p.value}
                    onChange={e => p.setter(e.target.value)}
                    id={p.id}
                    style={{ minHeight: 120, fontFamily: "'JetBrains Mono', monospace", fontSize: 12 }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Rate Limits Tab */}
          {tab === "limits" && (
            <div className="admin-flex-col" style={{ gap: 16 }}>
              <div className="admin-card">
                <div className="admin-card-title">API Rate Limits</div>
                <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 20, lineHeight: 1.6 }}>
                  Configure per-endpoint rate limits to control AI API costs and prevent abuse. Limits are applied per organization per 24-hour window.
                </p>
                <div className="admin-form-row admin-form-row-3" style={{ gap: 16 }}>
                  {[
                    { label: "Resume Screens / Day",         id: "limit-resume",    value: limitResume, setter: setLimitResume },
                    { label: "MCQ Generations / Day",        id: "limit-mcq",       value: limitMcq, setter: setLimitMcq },
                    { label: "Code Challenges / Day",        id: "limit-coding",    value: limitCoding, setter: setLimitCoding },
                    { label: "Interview Questions / Day",    id: "limit-interview", value: limitInterview, setter: setLimitInterview },
                    { label: "Bias Checks / Day",            id: "limit-bias",      value: limitBias, setter: setLimitBias },
                    { label: "Global Token Budget / Month",  id: "limit-tokens",    value: limitTokens, setter: setLimitTokens },
                  ].map(l => (
                    <div key={l.id} className="admin-form-group">
                      <label className="admin-form-label">{l.label}</label>
                      <input className="admin-input" type="number" value={l.value} onChange={e => l.setter(Number(e.target.value))} id={l.id} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-card admin-card-sm">
                <div className="admin-card-title">Overage Behavior</div>
                <div className="admin-form-group">
                  <label className="admin-form-label">When limit is reached</label>
                  <select className="admin-select" value={overageBehavior} onChange={e => setOverageBehavior(e.target.value)} id="overage-behavior" style={{ width: "100%", maxWidth: 300 }}>
                    <option value="Block requests and notify admin">Block requests and notify admin</option>
                    <option value="Queue requests for next day">Queue requests for next day</option>
                    <option value="Allow burst (charge overage)">Allow burst (charge overage)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* API Status Tab */}
          {tab === "status" && (
            <div>
              <div className="admin-health-grid">
                {[
                  { name: "OpenAI API",      key: "openai",  status: openaiKey ? "Connected" : "Not Configured" },
                  { name: "Google Gemini API", key: "gemini",  status: geminiKey ? "Connected" : "Not Configured" },
                  { name: "SMTP Email Service", key: "email",   status: (smtpUser && smtpPass) ? "Connected" : "Not Configured" },
                  { name: "Vector DB",       key: "vector",  status: "Connected" },
                ].map(svc => (
                  <div key={svc.key} className="admin-health-card">
                    <div className="admin-health-card-top">
                      <span className="admin-health-service">{svc.name}</span>
                      <span className={`status-badge ${svc.status === "Connected" ? "active" : "inactive"}`}>{svc.status}</span>
                    </div>
                    <div className="admin-health-metric">
                      <span className="admin-health-metric-label">API Key</span>
                      <span style={{ fontSize: 11, color: "var(--admin-slate)", fontFamily: "monospace" }}>
                        {svc.status === "Connected" ? "••••••••••••" : "Not Configured"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-card" style={{ marginTop: 20 }}>
                <div className="admin-card-title">API Key Management</div>
                <p style={{ fontSize: 13, color: "var(--admin-slate)", marginBottom: 16 }}>
                  API keys are stored securely in Firestore settings. Keys entered here will update the system config variables.
                </p>
                {[
                  { label: "Google Gemini API Key", id: "gemini-key",  value: geminiKey, setter: setGeminiKey, placeholder: "AIzaSy..." },
                  { label: "OpenAI API Key",     id: "openai-key",  value: openaiKey, setter: setOpenaiKey, placeholder: "sk-..." },
                  { label: "SMTP Sender Email",  id: "smtp-user",   value: smtpUser,  setter: setSmtpUser,  placeholder: "sender@gmail.com" },
                  { label: "SMTP App Password",  id: "smtp-pass",   value: smtpPass,  setter: setSmtpPass,  placeholder: "app password" },
                ].map(k => (
                  <div key={k.id} className="admin-form-group" style={{ marginBottom: 14 }}>
                    <label className="admin-form-label">{k.label}</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input className="admin-input" type="password" value={k.value} onChange={e => k.setter(e.target.value)} placeholder={k.placeholder} id={k.id} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
