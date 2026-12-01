"use client";

import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const links = [["Platform", "#features"], ["How it works", "#how"], ["Membership", "#levels"], ["FAQ", "#faq"]];

export function Header() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  useEffect(() => {
    let saved: string | null = null;
    try { saved = window.localStorage.getItem("cryptoparley_theme"); } catch { /* The default theme still works without storage. */ }
    const next = saved === "dark" ? "dark" : "light";
    setTheme(next);
    document.querySelector(".landing-site")?.setAttribute("data-theme", next);
  }, []);
  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { window.localStorage.setItem("cryptoparley_theme", next); } catch { /* Keep the selected theme for this page view. */ }
    document.querySelector(".landing-site")?.setAttribute("data-theme", next);
  };
  return <header className="landing-header">
    <div className="landing-header-inner container"><Logo />
      <nav className="landing-nav" aria-label="Main navigation">{links.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</nav>
      <div className="landing-header-actions"><button className="landing-theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === "dark" ? "bright" : "dark"} mode`} title={`${theme === "dark" ? "Bright" : "Dark"} mode`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button><a className="landing-signin" href="/sign-in">Sign in</a><a className="landing-header-cta" href="#download">Get started <ArrowUpRight size={16} /></a><button className="landing-menu-button" type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="landing-mobile-nav" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X size={21} /> : <Menu size={21} />}</button></div>
    </div>
    {open && <nav id="landing-mobile-nav" className="landing-mobile-nav container" aria-label="Mobile navigation">{links.map(([label, href]) => <a href={href} onClick={() => setOpen(false)} key={href}>{label}<ArrowUpRight size={15} /></a>)}<a href="/sign-in" onClick={() => setOpen(false)}>Sign in<ArrowUpRight size={15} /></a></nav>}
  </header>;
}
