import { CheckCircle2, Code2, Sparkles, Timer } from "lucide-react";

export function Assessment() {
  return <section className="assessment section" id="assessment">
    <div className="section-heading centered reveal"><p className="eyebrow">Evaluate more clearly</p><h2>Built for the full<br /><em>picture.</em></h2></div>
    <div className="assessment-console reveal">
      <div className="console-person"><div className="avatar avatar-student">AJ</div><p>Candidate</p><strong>Alex Johnson</strong><span>Product designer</span></div>
      <div className="console-core"><div className="core-rings"><Sparkles size={25} /></div><span>Elevate AI</span><small>Understanding response</small></div>
      <div className="console-person"><div className="avatar avatar-hr">SM</div><p>Hiring team</p><strong>Sofia Martinez</strong><span>Head of design</span></div>
      <div className="assessment-data"><div><Timer size={17} /><span>12:48</span><small>Remaining</small></div><div><Code2 size={17} /><span>08</span><small>Signals captured</small></div><div><CheckCircle2 size={17} /><span>94</span><small>Confidence</small></div></div>
      <div className="question-card"><span>01 / 12</span><p>How would you bring clarity to a complex product decision?</p><div className="option active">Start from the customer context <CheckCircle2 size={16} /></div><div className="option">Map constraints with the team</div></div>
    </div>
  </section>;
}
