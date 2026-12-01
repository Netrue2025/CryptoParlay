import { ArrowDownRight } from "lucide-react";

const steps = [
  ["01", "Create your account", "Set up your profile and secure your account."],
  ["02", "Fund your wallet", "Use your personal deposit details and track confirmation."],
  ["03", "Choose a strategy", "Review a signal, set your allocation, and decide when to copy."],
  ["04", "Build your network", "Share your referral link and follow activity across three tiers."],
];

export function HowItWorks() {
  return <section id="how" className="section how-section">
    <div className="container"><div className="section-heading section-heading-row"><div><div className="eyebrow">A simple flow</div><h2>Get started at your pace.</h2></div><p>Your market activity and referral network stay in view at every step.</p></div>
      <div className="steps-grid">{steps.map(([number, title, description]) => <article className="step-card" key={number}><span className="step-number">{number}</span><ArrowDownRight className="step-arrow" size={20} /><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div>
  </section>;
}
