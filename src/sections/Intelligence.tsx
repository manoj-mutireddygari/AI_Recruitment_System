import { ArrowUpRight, BrainCircuit, FileSearch, Network, ScanSearch, Sparkles } from "lucide-react";

export function Intelligence() {
  return <section className="intelligence section" id="intelligence">
    <div className="intelligence-copy reveal"><p className="eyebrow">Intelligence with intention</p><h2>Meet the system<br />behind the <em>signal.</em></h2><p>Elevate turns every resume, response, and conversation into a connected understanding of human potential.</p><a href="#assessment" className="text-link">See how it thinks <ArrowUpRight size={16} /></a></div>
    <div className="brain-stage reveal" aria-label="A visual representation of connected talent intelligence">
      <div className="resume-scan"><span>Candidate resume</span><strong>Alexandra Kim</strong><i /><i /><i /><i /><b>Scanning</b></div>
      <div className="orbital-sphere"><span className="orbit orbit-a" /><span className="orbit orbit-b" /><span className="orbit orbit-c" /></div>
      <div className="neural-core"><BrainCircuit size={70} strokeWidth={1} /></div>
      <div className="signal-chip chip-resume"><FileSearch size={15} /> Resume</div><div className="signal-chip chip-skills"><Network size={15} /> Skills map</div><div className="signal-chip chip-match"><ScanSearch size={15} /> Match 97%</div>
      <div className="recommendation-chip"><span><Sparkles size={13} /></span><p><strong>Recommended</strong> Strong leadership signal</p></div>
      <span className="node n1" /><span className="node n2" /><span className="node n3" /><span className="node n4" /><span className="node n5" /><span className="node n6" />
    </div>
  </section>;
}
