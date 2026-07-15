import { ArrowUpRight, Sparkles } from "lucide-react";

export function Universe() {
  return <section className="universe section" id="universe"><div className="universe-network" aria-hidden="true">{Array.from({ length: 80 }).map((_, index) => <i key={index} style={{ "--x": `${(index * 41) % 100}%`, "--y": `${(index * 67) % 100}%`, "--d": `${1 + (index % 7) * 0.32}s` } as React.CSSProperties} />)}<div className="network-lines" /></div><div className="universe-content reveal"><img src="/elevate-secondary-logo.png" alt="Elevate" /><p className="eyebrow"><Sparkles size={14} /> The future is already in motion</p><h2>Every career begins<br />with an <em>opportunity.</em></h2><p>Elevate makes it possible.</p><a href="mailto:hello@elevate.ai" className="button button-primary magnetic">Build your future <ArrowUpRight size={16} /></a></div></section>;
}
