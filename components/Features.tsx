import { Activity, ArrowRight, Network, Radar, ShieldCheck, Wallet, Waypoints } from "lucide-react";

const features = [
  { icon: Radar, number: "01", title: "Signals, on your terms", description: "Review each strategy, set an allocation, and pause or resume copying when you choose." },
  { icon: Wallet, number: "02", title: "A clearer portfolio", description: "Keep balances, personal deposit details, and transaction updates within easy reach." },
  { icon: Network, number: "03", title: "A network that makes sense", description: "Follow your three-tier referral tree and the commission you have earned from it." },
  { icon: Activity, number: "04", title: "Market movement at a glance", description: "Review active signals, performance history, and account activity in one place." },
  { icon: Waypoints, number: "05", title: "Membership with a path", description: "See your current tier, its benefits, and what lies ahead as your account grows." },
  { icon: ShieldCheck, number: "06", title: "More control over access", description: "Secure account settings and a traceable record of deposits and withdrawals." },
];

export function Features() {
  return <section id="features" className="section features-section">
    <div className="container">
      <div className="section-heading"><div className="eyebrow">The essentials</div><h2>Everything you need.<br /><span>Nothing in the way.</span></h2><p>Designed to make the activity, the numbers, and your next move easier to see.</p></div>
      <div className="feature-grid">{features.map(({ icon: Icon, number, title, description }) => <article className="feature-card" key={number}>
        <div className="feature-card-top"><span className="feature-icon"><Icon size={20} strokeWidth={1.8} /></span><span className="feature-number">{number}</span></div>
        <h3>{title}</h3><p>{description}</p><ArrowRight className="feature-arrow" size={18} />
      </article>)}</div>
    </div>
  </section>;
}
