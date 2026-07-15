import { Activity, Mic, Sparkles } from "lucide-react";

export function Interview() {
  return <section className="interview section">
    <div className="section-heading centered reveal"><p className="eyebrow">The human moment, enhanced</p><h2>Present in every<br /><em>important conversation.</em></h2></div>
    <div className="meeting-window reveal">
      <div className="meeting-bar"><span /><span /><span /><p>Elevate live interview</p><span>38:12</span></div>
      <div className="meeting-body">
        <svg className="meeting-connector-svg" viewBox="0 0 600 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <defs>
            <linearGradient id="connector-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2563eb" />
              <stop offset="50%" stopColor="#7c3aed" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          <path className="connector-path" d="M 90 60 C 200 -20, 400 -20, 510 60" />
        </svg>
        <div className="meeting-person candidate">
          <div className="portrait portrait-one">AJ</div>
          <p>Alex Johnson</p>
          <span>Candidate</span>
          <div className="candidate-bubble">"I'd love to share my systems design framework."</div>
        </div>
        <div className="meeting-ai">
          <div className="ai-pulse"><Sparkles size={23} /></div>
          <p>Listening for what matters</p>
          <div className="waveform">{Array.from({ length: 20 }).map((_, index) => <i key={index} style={{ height: `${18 + ((index * 13) % 38)}px` }} />)}</div>
          <div className="suggestion"><Activity size={15} /> Strong systems thinking signal</div>
        </div>
        <div className="meeting-person interviewer">
          <div className="portrait portrait-two">SM</div>
          <p>Sofia Martinez</p>
          <span>Hiring team</span>
          <div className="interviewer-bubble">"Excellent, let's discuss your systems design approach."</div>
        </div>
      </div>
      <div className="meeting-score"><span>Interview signal</span><strong>94</strong><div><i /><i /><i /><i /><i /></div><Mic size={15} /></div>
    </div>
  </section>;
}
