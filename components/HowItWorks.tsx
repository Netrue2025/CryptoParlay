import { ArrowDownRight } from "lucide-react";

const steps = [
  ["1", "Create your account", "Set up your profile and secure your account."],
  ["2", "Fund your wallet", "Add funds using your personal deposit details."],
  ["3", "Join a trade", "Choose an available strategy and join when you are ready."],
  ["4", "Withdraw directly to your wallet in minutes", "Request a direct payout to your wallet."],
];

export function HowItWorks() {
  return <section id="how" className="section how-section">
    <div className="container"><div className="section-heading section-heading-row"><div><div className="eyebrow">Four simple steps</div><h2>Get started at your pace.</h2></div><p>From your first account to your first payout, each step stays clear.</p></div>
      <div className="steps-grid">{steps.map(([number, title, description]) => <article className="step-card" key={number}><span className="step-number">{number}</span><ArrowDownRight className="step-arrow" size={20} /><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div>
  </section>;
}
