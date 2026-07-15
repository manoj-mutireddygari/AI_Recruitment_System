import { Check, Code2, FileText, Mic, Send, Sparkles } from "lucide-react";
import { journeyStages } from "../constants/journey";
import type { JourneyStage } from "../types";

const icons = { document: FileText, spark: Sparkles, check: Check, code: Code2, voice: Mic, offer: Send };

function StageCard({ stage }: { stage: JourneyStage }) {
  const Icon = icons[stage.icon as keyof typeof icons];
  return <article className="journey-card" data-side={stage.side}>
    <div className="stage-visual" aria-hidden="true">
      <span className="stage-orbit" /><span className="stage-orbit stage-orbit-inner" />
      <div className="journey-icon"><Icon size={31} strokeWidth={1.35} /></div>
      <span className="visual-signal signal-one" /><span className="visual-signal signal-two" /><span className="visual-signal signal-three" />
    </div>
    <div className="stage-content">
      <div className="card-top"><span>{stage.index}</span><span className="status-dot" /> <span>In flow</span></div>
      <p className="journey-card-subtitle">{stage.metric}</p>
      <h3>{stage.title}</h3>
      <p className="journey-card-description">{stage.description}</p>
      <div className="card-metric"><span>Elevate intelligence</span><span>+</span></div>
    </div>
  </article>;
}

export function Journey() {
  return <section className="journey" id="journey">
    <div className="section-heading reveal"><p className="eyebrow">One uninterrupted flow</p><h2>Every signal,<br /><em>seen in context.</em></h2><p>From the first hello to the offer they remember, Elevate makes every decision feel inevitable.</p></div>
    <div className="journey-flow">
      <div className="journey-left-col">
        <aside className="journey-stage-panel" aria-live="polite"><div className="journey-progress"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" /><circle className="journey-progress-ring" cx="60" cy="60" r="52" /></svg><strong data-journey-stage-index>01</strong></div><p className="journey-stage-kicker">Now surfacing</p><h3 data-journey-stage-title>Resume analysis</h3><p className="journey-stage-description" data-journey-stage-description>Structure, intent, and potential understood in moments.</p><div className="journey-stage-steps" aria-label="Hiring stages">{journeyStages.map((stage) => <span data-stage-step={stage.index} key={stage.index}>{stage.index}</span>)}</div></aside>
        <div className="journey-arc" aria-hidden="true"><span className="journey-arc-glow" /><span className="journey-arc-marker marker-one" /><span className="journey-arc-marker marker-two" /><span className="journey-arc-marker marker-three" /></div>
        <svg className="journey-path" viewBox="0 0 240 920" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="journey-gradient" x1="0" y1="1" x2="1" y2="0"><stop stopColor="#06b6d4" /><stop offset=".55" stopColor="#2563eb" /><stop offset="1" stopColor="#7c3aed" /></linearGradient><filter id="journey-blur"><feGaussianBlur stdDeviation="4" /></filter></defs><path className="journey-path-haze" d="M118 900C28 770 211 690 116 570S35 377 118 280 186 116 114 12" /><path id="journey-path-line" d="M118 900C28 770 211 690 116 570S35 377 118 280 186 116 114 12" /><circle className="journey-path-signal" cx="118" cy="900" r="9" /></svg>
      </div>
      <div className="journey-right-col">
        {journeyStages.map((stage) => <StageCard key={stage.index} stage={stage} />)}
      </div>
    </div>
  </section>;
}
