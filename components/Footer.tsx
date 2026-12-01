import { ArrowUpRight } from "lucide-react";
import { Logo } from "./Logo";
import { siteConfig } from "../config/site";

export function Footer() {
  return <footer className="landing-footer"><div className="container footer-main">
    <div className="footer-brand"><Logo /><p>Market tools and a network that move with you.</p></div>
    <div className="footer-links"><a href="#features">Platform</a><a href="#levels">Membership</a><a href="#faq">Help and FAQ</a><a href="#top">Back to top <ArrowUpRight size={14} /></a></div>
  </div><div className="container footer-bottom"><span>© 2026 CryptoParlay</span><span>Trading involves risk. Make every decision with care.</span><span>Version {siteConfig.version}</span></div></footer>;
}
