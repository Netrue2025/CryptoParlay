"use client";

import { PointerEvent, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { markAppSetupComplete } from "../lib/referral-install";
import { SetupVisual } from "./SetupVisual";

const slides = [
  {
    eyebrow: "01 / PORTFOLIO",
    title: <>Your portfolio.<br /><span>At a glance.</span></>,
    copy: "Balance. Markets. Performance.",
  },
  {
    eyebrow: "02 / COPY TRADING",
    title: <>Copy trading.<br /><span>Your call.</span></>,
    copy: "Choose a strategy. Pause anytime.",
  },
  {
    eyebrow: "03 / WALLET",
    title: <>Your wallet.<br /><span>Moves, tracked.</span></>,
    copy: "Deposits. Withdrawals. Activity.",
  },
] as const;

export function WelcomeCarousel() {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const slide = slides[active];
  const finish = (destination: "/sign-up" | "/sign-in") => {
    markAppSetupComplete();
    router.push(destination);
  };
  const next = () => active < slides.length - 1 ? setActive(active + 1) : finish("/sign-up");

  return <main className="welcome-page welcome-light welcome-intro">
    <div className="welcome-shell">
      <a className="welcome-brand" href="/pwa" aria-label="CryptoParlay"><span className="brand-icon-crop"><img src="/cryptoparley-logo.png" alt="" /></span><span>CryptoParlay</span></a>
      <div className="intro-progress" aria-label={`Step ${active + 1} of ${slides.length}`}>
        <div className="intro-progress-label"><span>APP TOUR</span><b>{String(active + 1).padStart(2, "0")} <i>/ {String(slides.length).padStart(2, "0")}</i></b></div>
        <div className="intro-progress-bars">{slides.map((item, index) => <span key={item.eyebrow} className={index <= active ? "filled" : ""} />)}</div>
      </div>
      <section className="intro-stage" key={active} aria-live="polite" onPointerDown={(event: PointerEvent<HTMLElement>) => { swipeStart.current = event.clientX; }} onPointerUp={(event: PointerEvent<HTMLElement>) => {
        if (swipeStart.current === null) return;
        const distance = event.clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(distance) < 55) return;
        if (distance < 0) setActive((current) => Math.min(slides.length - 1, current + 1));
        else setActive((current) => Math.max(0, current - 1));
      }} onPointerCancel={() => { swipeStart.current = null; }}>
        <div className="intro-copy"><span className="intro-eyebrow">{slide.eyebrow}</span><h1>{slide.title}</h1><p>{slide.copy}</p></div>
        <SetupVisual step={active} />
      </section>
      <div className="intro-bottom"><div className="intro-controls"><button className="intro-back" type="button" onClick={() => setActive(Math.max(0, active - 1))} disabled={active === 0} aria-label="Previous step"><ArrowLeft size={18} /></button><button className="intro-next" type="button" onClick={next}>{active === slides.length - 1 ? "Create account" : "Continue"}{active === slides.length - 1 ? <Check size={17} /> : <ArrowRight size={17} />}</button></div>
        {active === slides.length - 1 && <button className="intro-signin" type="button" onClick={() => finish("/sign-in")}>Already have an account? <span>Sign in</span></button>}
      </div>
    </div>
  </main>;
}
