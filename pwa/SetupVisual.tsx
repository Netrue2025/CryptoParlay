import { Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, Bell, TrendingUp, CircleCheck, CircleHelp, Compass, Eye, LockKeyhole, Search, ShieldCheck, Sparkles, Wallet, Zap } from "lucide-react";

export function SetupVisual({ step }: { step: number }) {
  return <div className={`setup-visual setup-visual-${step}`} aria-hidden="true">
    <div className="setup-float setup-float-market"><span><TrendingUp size={14} /></span><div><small>MARKET SNAPSHOT</small><strong>BTC / USD <i>Live</i></strong></div></div>
    <div className="setup-float setup-float-safe"><span><ShieldCheck size={15} /></span><strong>Your choices stay in your control</strong></div>
    <div className="setup-phone">
      <div className="setup-status"><span>9:41</span><span className="setup-status-symbols"><i /><i /><b /></span></div>
      <header className="setup-app-header"><div className="setup-app-brand"><img src="/cryptoparley-logo.png" alt="" /><span>CryptoParlay<small>TRADING, IN VIEW</small></span></div><button type="button" tabIndex={-1}><Bell size={15} /></button></header>
      {step === 0 && <>
        <div className="setup-screen-kicker">OVERVIEW <span>DEMO</span></div>
        <div className="setup-balance-card"><div><span>Portfolio balance</span><Eye size={13} /></div><strong>••••••••</strong><small><i /> Your account, at a glance</small>
          <svg viewBox="0 0 300 62" preserveAspectRatio="none"><path d="M0 50 34 43 61 47 91 31 121 38 153 25 181 33 214 15 244 23 275 8 300 11" /><path d="M0 50 34 43 61 47 91 31 121 38 153 25 181 33 214 15 244 23 275 8 300 11V62H0Z" className="setup-chart-fill" /></svg>
        </div>
        <div className="setup-screen-heading"><strong>Markets</strong><span>Explore <ArrowRight size={11} /></span></div>
        <div className="setup-market-row"><img src="/coin-logos/bitcoin.png" alt="" /><span><b>Bitcoin</b><small>BTC / USDT</small></span><strong>Market<br /><i>Open</i></strong></div>
        <div className="setup-market-row"><img src="/coin-logos/ethereum.png" alt="" /><span><b>Ethereum</b><small>ETH / USDT</small></span><strong>Market<br /><i>Open</i></strong></div>
      </>}
      {step === 1 && <>
        <div className="setup-screen-kicker">COPY TRADING <span>DEMO</span></div>
        <div className="setup-intro-card"><span className="setup-large-icon"><Compass size={19} /></span><div><strong>Explore strategies</strong><small>Review the details before you choose.</small></div></div>
        <div className="setup-screen-heading"><strong>Strategies</strong><button type="button" tabIndex={-1}><Search size={13} /> Search</button></div>
        <div className="setup-strategy-row"><span className="setup-coin-mark btc">₿</span><span><b>Bitcoin Momentum</b><small>BTC / USDT · Spot</small></span><ArrowRight size={14} /></div>
        <div className="setup-strategy-row"><span className="setup-coin-mark eth">◆</span><span><b>Ethereum Trend</b><small>ETH / USDT · Spot</small></span><ArrowRight size={14} /></div>
        <div className="setup-allocation"><div><span><Wallet size={13} /> Your allocation</span><b>Set when you join</b></div><span className="setup-allocation-track"><i /></span><small>You can pause or stop copying from your account.</small></div>
      </>}
      {step === 2 && <>
        <div className="setup-screen-kicker">WALLET &amp; ACTIVITY <span>DEMO</span></div>
        <div className="setup-wallet-card"><span><Wallet size={16} /></span><div><small>Account balances</small><strong>Easy to follow</strong></div><ArrowUpRight size={15} /></div>
        <div className="setup-action-row"><div><span><ArrowDownLeft size={15} /></span><b>Deposit</b></div><div><span><ArrowUpRight size={15} /></span><b>Withdraw</b></div></div>
        <div className="setup-screen-heading"><strong>Activity</strong><span>See all <ArrowRight size={11} /></span></div>
        <div className="setup-activity-row"><span className="setup-activity-icon"><ArrowDownLeft size={14} /></span><span><b>Deposit status</b><small>Follow confirmations</small></span><CircleCheck size={15} /></div>
        <div className="setup-activity-row"><span className="setup-activity-icon yellow"><Activity size={14} /></span><span><b>Trading activity</b><small>Keep your updates close</small></span><ArrowRight size={14} /></div>
        <div className="setup-security-note"><LockKeyhole size={12} /> Account settings and support are easy to find</div>
      </>}
      <footer className="setup-phone-nav"><span className={step === 0 ? "active" : ""}><Wallet size={13} />Home</span><span className={step === 1 ? "active" : ""}><Zap size={13} />Signals</span><span className={step === 2 ? "active" : ""}><Activity size={13} />Activity</span><span><CircleHelp size={13} />Help</span></footer>
    </div>
    <div className="setup-sparkle setup-sparkle-one"><Sparkles size={15} /></div><div className="setup-sparkle setup-sparkle-two"><CircleCheck size={14} /></div>
  </div>;
}

