import { ShieldAlert } from "lucide-react";

export function RiskDisclosure() {
  return <section className="container risk-section"><div className="risk-note"><span><ShieldAlert size={18} /></span><div><strong>Trading involves risk</strong><p>Copy trading can result in losses. Past performance does not guarantee future results. Referral earnings depend on your network's activity. Only use funds you can afford to lose.</p></div></div></section>;
}
