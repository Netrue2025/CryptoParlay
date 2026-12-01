import { ArrowUpRight, Crown, Gem, Sparkles } from "lucide-react";

const levels = [
  { name: "Basic", marker: "01", icon: Sparkles, note: "A clear place to start.", detail: "Core wallet, signal browsing, and referral tools for your first steps.", featured: false },
  { name: "Plus", marker: "02", icon: Gem, note: "More room to grow.", detail: "A stronger tier for active members building a trading and referral routine.", featured: true },
  { name: "Premium", marker: "03", icon: Crown, note: "A higher level of access.", detail: "The highest membership tier, with priority support and top-tier benefits.", featured: false },
];

export function Levels() {
  return <section id="levels" className="section levels-section">
    <div className="container">
      <div className="section-heading section-heading-row"><div><div className="eyebrow">Membership</div><h2>Choose your pace.</h2></div><p>Three simple tiers, with progress shaped by the activity and qualifications in your account.</p></div>
      <div className="level-grid">{levels.map(({ name, marker, icon: Icon, note, detail, featured }) => <article className={`level-card${featured ? " level-card-featured" : ""}`} key={name}>
        <div className="level-card-top"><span className="level-marker">{marker}</span><Icon size={22} strokeWidth={1.7} /></div>
        <p className="level-note">{note}</p><h3>{name}</h3><p className="level-description">{detail}</p>
        <a href="#how" className="level-link">Explore membership <ArrowUpRight size={16} /></a>
      </article>)}</div>
      <p className="level-footnote">Membership details and qualification rules are shown in your account.</p>
    </div>
  </section>;
}
