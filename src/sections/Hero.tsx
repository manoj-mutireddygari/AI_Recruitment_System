import { ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, Play, Sparkles } from "lucide-react";

export function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-sticky">
        <div className="hero-mesh" aria-hidden="true" /><div className="ambient ambient-one" /><div className="ambient ambient-two" />
        <svg className="hero-network" viewBox="0 0 1200 700" fill="none" aria-hidden="true">
          <g className="network-lines">
            <path d="M116 510C246 276 362 468 501 260S770 534 895 274s167 25 229-162" />
            <path d="M82 352c188-144 268 136 429 42s151-269 328-116 217-116 323-30" />
            <path d="M176 632c159-223 270-21 403-123s217-200 378-45 176-60 215-119" />
            <path d="M217 120c86 126 209 111 311 24s191 1 279 116 153 24 251 80" />
          </g>
          <g className="network-nodes">{[[116,510],[246,276],[362,468],[501,260],[630,440],[770,534],[895,274],[1082,299],[82,352],[511,394],[839,278],[176,632],[579,509],[957,464],[217,120],[528,144],[807,260],[1058,340]].map(([cx, cy], index) => <circle key={index} cx={cx} cy={cy} r={index % 3 === 0 ? 5 : 3} />)}</g>
        </svg>
        <div className="hero-rings" aria-hidden="true"><span className="ring-half ring-half-left" /><span className="ring-half ring-half-right" /></div>
        <div className="hero-beam" aria-hidden="true" />
        <div className="hero-intro">
          <div className="hero-copy">
            <p className="hero-badge"><Sparkles size={13} /> The intelligent hiring system</p>
            <h1 className="hero-headline"><span className="hero-title-primary">Recruitment,</span><span className="hero-elevated-mask"><em className="hero-title-elevated">Elevated.</em></span><span className="hero-title-glow" aria-hidden="true" /></h1>
            <p className="hero-subtitle">A decision intelligence platform for teams who want to discover extraordinary people before anyone else does.</p>
            <div className="hero-actions"><a className="button button-primary magnetic" href="#journey">Explore platform <ArrowUpRight size={16} /></a><a className="button button-secondary magnetic" href="#intelligence"><Play size={14} fill="currentColor" /> Watch demo</a></div>
            <dl className="hero-stats"><div><dt><span data-count="150">0</span>+</dt><dd>Companies</dd></div><div><dt><span data-count="25">0</span>K+</dt><dd>Candidates</dd></div><div><dt><span data-count="97">0</span>%</dt><dd>AI accuracy</dd></div></dl>
          </div>
          <div className="hero-showcase tilt-card" aria-label="Live recruitment intelligence dashboard preview">
            <div className="showcase-surface">
              <div className="showcase-topbar"><span className="surface-logo">e</span><span>Talent intelligence</span><span className="surface-live"><i /> Live</span></div>
              <div className="showcase-sidebar"><span className="side-active" /><span /><span /><span /><span /></div>
              <div className="showcase-content"><div className="showcase-heading"><div><small>Senior product designer</small><strong>Candidate signal</strong></div><span>Today <ArrowRight size={12} /></span></div><div className="candidate-profile"><div className="candidate-avatar">AK</div><div><strong>Alexandra Kim</strong><span>Product design · London</span></div><CheckCircle2 size={18} /></div><div className="showcase-chart"><div className="chart-label"><span>Talent match</span><strong>97<small>%</small></strong></div><svg viewBox="0 0 260 88" aria-hidden="true"><path d="M2 74C24 67 31 39 52 48s27 26 46 13S121 20 142 36s21 22 40 10 24-42 43-30 16 28 33 5" /><path className="chart-area" d="M2 74C24 67 31 39 52 48s27 26 46 13S121 20 142 36s21 22 40 10 24-42 43-30 16 28 33 5V88H2Z" /></svg></div></div>
            </div>
            <div className="showcase-resume"><span>RESUME</span><strong>Alexandra<br />Kim</strong><i /><i /><i /><div className="resume-score">97%</div></div>
            <div className="showcase-note"><span className="note-icon"><Sparkles size={13} /></span><p><strong>AI insight</strong> Exceptional systems thinking</p></div>
          </div>
        </div>
        <div className="hero-scroll-cue"><ArrowDown size={16} /><span>Scroll to enter</span></div>
        <div className="hero-number">01 <span>/ 08</span></div>
      </div>
    </section>
  );
}
