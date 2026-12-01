import { Activity, ArrowDown, ArrowUpRight, Network, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { DownloadGate } from "./DownloadGate";

export function Hero() {
  return <section id="top" className="landing-hero">
    <div className="container landing-hero-layout">
      <div className="hero-copy">
        <div className="landing-live-label"><span /> Built for a smarter market routine</div>
        <h1 className="landing-hero-title">Trade with a little more <span>conviction.</span></h1>
        <p className="landing-hero-description">Follow market signals, keep your portfolio close, and build your referral network in one clear trading experience.</p>
        <DownloadGate />
        <div className="landing-hero-proof"><span><ShieldCheck size={16} /> Wallet and activity in view</span><span><TrendingUp size={16} /> Copy at your own pace</span></div>
      </div>

      <div className="hero-visual" role="img" aria-label="CryptoParlay trading app displayed on a black titanium iPhone">
        <div className="hero-glow" />
        <div className="iphone-mockup">
          <img className="iphone-screen" src="/cryptoparley-phone-screen.svg" alt="" aria-hidden="true" />
          <img className="iphone-frame" src="/cryptoparley-iphone-frame.png" alt="" aria-hidden="true" />
        </div>
        <div className="hero-float-card hero-market-card"><span className="hero-float-icon"><img src="/coin-logos/bitcoin.png" alt="" /></span><span><small>BTC / USD</small><strong>+4.8% <i>today</i></strong></span><ArrowUpRight size={18} /></div>
        <div className="hero-float-card hero-network-card"><span className="hero-network-mark"><ArrowDown size={17} /></span><span><small>NETWORK ACTIVITY</small><strong>Your circle is growing</strong></span><span className="hero-online-dot" /></div>
      </div>
    </div>
    <div className="hero-bottom-line"><span><Activity size={14} />Market insights</span><span><Wallet size={14} />Portfolio overview</span><span><Network size={14} />Referral network</span></div>
  </section>;
}
