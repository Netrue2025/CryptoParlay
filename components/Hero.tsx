"use client";

import { Activity, ArrowUpRight, ArrowDownRight, Network, ShieldCheck, TrendingUp, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { DownloadGate } from "./DownloadGate";

type Pair = { label: string; instrument: string; symbol: string; image?: string; tone: string };
type Ticker = { last?: string; open24h?: string };
type MarketResponse = { data?: Ticker[]; code?: string };

const pairs: Pair[] = [
  { label: "BTC / USD", instrument: "BTC-USDT", symbol: "₿", image: "/coin-logos/bitcoin.png", tone: "bitcoin" },
  { label: "ETH / USDT", instrument: "ETH-USDT", symbol: "Ξ", image: "/coin-logos/ethereum.png", tone: "ethereum" },
  { label: "SOL / USDT", instrument: "SOL-USDT", symbol: "S", tone: "solana" },
  { label: "TRX / USDT", instrument: "TRX-USDT", symbol: "◆", image: "/coin-logos/tron.png", tone: "tron" },
];

export function Hero() {
  const [changes, setChanges] = useState<(number | null)[]>(pairs.map(() => null));
  const [slots, setSlots] = useState([0, 1, 2, 3]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      const values = await Promise.all(pairs.map(async ({ instrument }) => {
        try {
          const response = await fetch(`https://www.okx.com/api/v5/market/ticker?instId=${instrument}`, { cache: "no-store" });
          if (!response.ok) return null;
          const result = await response.json() as MarketResponse;
          const ticker = result.data?.[0];
          const last = Number(ticker?.last);
          const open = Number(ticker?.open24h);
          return Number.isFinite(last) && Number.isFinite(open) && open > 0 ? ((last - open) / open) * 100 : null;
        } catch {
          return null;
        }
      }));
      if (!cancelled) setChanges((current) => values.map((value, index) => value ?? current[index]));
    };
    void refresh();
    const tickerTimer = window.setInterval(() => void refresh(), 30_000);
    const placementTimer = window.setInterval(() => {
      setSlots(() => {
        const next = [0, 1, 2, 3];
        for (let i = next.length - 1; i > 0; i -= 1) {
          const j = Math.floor(Math.random() * (i + 1));
          [next[i], next[j]] = [next[j], next[i]];
        }
        return next;
      });
    }, 4_200);
    return () => { cancelled = true; window.clearInterval(tickerTimer); window.clearInterval(placementTimer); };
  }, []);

  return <section id="top" className="landing-hero">
    <div className="container landing-hero-layout">
      <div className="hero-copy">
        <div className="landing-live-label"><span /> Built for a smarter market routine</div>
        <h1 className="landing-hero-title">Trade with a little more <span>conviction.</span></h1>
        <p className="landing-hero-description">Follow market signals, keep your portfolio close, and build your referral network in one clear trading experience.</p>
        <DownloadGate />
        <div className="landing-hero-proof"><span><ShieldCheck size={16} /> Wallet and activity in view</span><span><TrendingUp size={16} /> Copy at your own pace</span></div>
      </div>

      <div className="hero-visual" role="group" aria-label="CryptoParlay market app displayed on a phone with live market changes">
        <div className="hero-glow" />
        <div className="iphone-mockup">
          <img className="iphone-screen" src="/cryptoparley-phone-screen.svg" alt="" aria-hidden="true" />
          <img className="iphone-frame" src="/cryptoparley-iphone-frame.png" alt="" aria-hidden="true" />
        </div>
        {pairs.map((pair, index) => {
          const change = changes[index];
          const positive = change === null || change >= 0;
          return <div className={`hero-float-card hero-pair-card ${pair.tone}`} data-slot={slots[index]} key={pair.instrument}>
            <span className="hero-pair-icon">{pair.tone === "solana" ? <svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="solana-mark" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#52C8A5"/><stop offset="1" stopColor="#6559D6"/></linearGradient></defs><path fill="url(#solana-mark)" d="M6.1 4.4h13.1l-2.8 2.9H3.3l2.8-2.9Zm-2.8 6.1h13.1l2.8 2.9H6.1l-2.8-2.9Zm2.8 6.1h13.1l-2.8 2.9H3.3l2.8-2.9Z"/></svg> : pair.image ? <img src={pair.image} alt="" /> : pair.symbol}</span>
            <span className="hero-pair-copy"><small>{pair.label}</small><strong className={positive ? "positive" : "negative"}>{change === null ? "--" : `${change >= 0 ? "+" : ""}${change.toFixed(2)}%`} <i>24h</i></strong></span>
            {positive ? <ArrowUpRight size={17} /> : <ArrowDownRight size={17} />}
          </div>;
        })}
      </div>
    </div>
    <div className="hero-bottom-line"><span><Activity size={14} />Market insights</span><span><Wallet size={14} />Portfolio overview</span><span><Network size={14} />Referral network</span></div>
  </section>;
}
