import { ArrowUpRight, Smartphone } from "lucide-react";

const steps = ["Open this page on your phone", "Choose install or add to home screen", "Launch CryptoParlay from your home screen"];

export function InstallSteps() {
  return <section className="section install-section"><div className="container install-panel">
    <div className="install-panel-head"><span className="install-panel-icon"><Smartphone size={22} /></span><div><div className="eyebrow">Made for your phone</div><h2>A trading companion that travels.</h2></div><a className="install-panel-cta" href="#download">Install CryptoParlay <ArrowUpRight size={17} /></a></div>
    <div className="install-step-grid">{steps.map((step, index) => <div className="install-step" key={step}><span>0{index + 1}</span><p>{step}</p></div>)}</div>
    <p className="install-platform-note">On iPhone or iPad, open this page in Safari, tap Share, scroll to Add to Home Screen, then tap Add.</p>
  </div></section>;
}
