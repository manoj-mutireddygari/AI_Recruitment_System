const stories = [
  ["The best talent was there. Elevate helped us see it sooner.", "Meera Shah", "VP, People at Latitude"],
  ["We made the hiring process feel as thoughtful as the product we build.", "Daniel Ross", "Founder at Current"],
  ["Every interview now starts with clarity instead of a blank page.", "Nina Williams", "Talent lead at Form"],
];

export function Stories() {
  const marqueeStories = [...stories, ...stories];
  return <section className="stories section" id="stories"><div className="section-heading centered reveal"><p className="eyebrow">Trusted by teams who care</p><h2>Ambition recognizes<br /><em>ambition.</em></h2></div><div className="story-marquee reveal"><div className="stories-track">{marqueeStories.map(([quote, name, role], index) => <article className={`story-card tilt-card story-${index % stories.length}`} key={`${name}-${index}`}><div className="quote-mark">“</div><blockquote>{quote}</blockquote><footer><div className={`story-avatar avatar-${index % stories.length}`}>{name.split(" ").map((word) => word[0]).join("")}</div><div><strong>{name}</strong><span>{role}</span></div></footer></article>)}</div></div></section>;
}
