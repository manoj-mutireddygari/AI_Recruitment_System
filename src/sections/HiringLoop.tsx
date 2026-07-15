const phases = ["Applied", "Screened", "Assessment", "Coding", "Interview", "Offer", "Hired"];

export function HiringLoop() {
  return <section className="hiring-loop section">
    <div className="loop-visual reveal">
      <div className="loop-track">
        <svg className="loop-track-svg" viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <circle className="track-circle circle-outer" cx="250" cy="250" r="248" />
          <circle className="track-circle circle-middle" cx="250" cy="250" r="165" />
          <circle className="track-circle circle-inner" cx="250" cy="250" r="82" />
        </svg>
        {phases.map((phase, index) => <div className={`loop-stop stop-${index}`} key={phase}><span>{index + 1}</span><small>{phase}</small></div>)}
        <div className="loop-orb orb-one" /><div className="loop-orb orb-two" />
      </div>
    </div>
    <div className="loop-copy reveal"><p className="eyebrow">Your hiring rhythm</p><h2>Momentum,<br /><em>made visible.</em></h2><p>A complete view of every person in motion, without making anyone feel like a number.</p></div>
  </section>;
}
