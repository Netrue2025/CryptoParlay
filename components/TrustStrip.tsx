import { Clock3, Fingerprint, Radio, SlidersHorizontal } from "lucide-react";

const items = [[Clock3, "1–24 hour withdrawal window"], [Fingerprint, "Account security tools"], [Radio, "Deposit status updates"], [SlidersHorizontal, "Signals you can control"]] as const;

export function TrustStrip() {
  return <div className="trust-strip"><div className="container trust-strip-grid">{items.map(([Icon, label]) => <div className="trust-item" key={label}><span><Icon size={18} strokeWidth={1.8} /></span>{label}</div>)}</div></div>;
}
