"use client";

import { Download, Smartphone } from "lucide-react";
import { useEffect, useState } from "react";
import { savePendingReferral } from "../lib/referral-install";

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};
type InstallWindow = Window & { __cryptoparleyInstallPrompt?: InstallPrompt };

export function DownloadGate() {
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpText, setHelpText] = useState("");
  const [helpTitle, setHelpTitle] = useState("Install CryptoParlay");
  const [installed, setInstalled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [referralCode, setReferralCode] = useState("");

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("ref");
    if (code) {
      const saved = savePendingReferral(code);
      setReferralCode(saved);
      if (saved) { setHelpText("Install CryptoParlay, then open the app from your home screen. Your saved referral code will be ready on the registration form."); setHelpOpen(true); }
    }
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in window.navigator && Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));
    setInstalled(isStandalone);
    const captureInstallPrompt = () => {
      const installWindow = window as InstallWindow;
      if (!installWindow.__cryptoparleyInstallPrompt) return;
      setInstallPrompt(installWindow.__cryptoparleyInstallPrompt);
      delete installWindow.__cryptoparleyInstallPrompt;
    };
    const onInstalled = () => { setInstalled(true); setInstallPrompt(null); setHelpOpen(false); };
    captureInstallPrompt();
    window.addEventListener("cryptoparley-install-prompt", captureInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("cryptoparley-install-prompt", captureInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!installPrompt) {
      const userAgent = navigator.userAgent;
      const isIOS = /iphone|ipad|ipod/i.test(userAgent);
      const isAndroid = /android/i.test(userAgent);
      const isChrome = /chrome|crios/i.test(userAgent) && !/edg|opr|samsungbrowser/i.test(userAgent);
      const guidance = installed
        ? "CryptoParlay is installed. Launch it from your home screen to continue."
        : !window.isSecureContext
        ? "Open the secure HTTPS version of CryptoParlay to install it. Browsers block PWA installation from a local network address."
        : isIOS
          ? "On iPhone, open this page in Safari (not inside another app). Tap Share (the square with an up arrow), scroll down and tap Add to Home Screen. If shown, turn on Open as Web App, then tap Add. CryptoParlay will appear on your Home Screen."
          : isAndroid
            ? isChrome
              ? "Chrome has not made the install prompt available yet. Reload this page and try again; if CryptoParlay is already installed, open it from your Home screen."
              : "This browser did not offer direct installation. Open CryptoParlay in Chrome and try again."
            : "Direct installation is unavailable in this browser. Try opening CryptoParlay in Chrome.";
      setHelpTitle(installed ? "Already installed" : isIOS ? "Add to Home Screen" : isAndroid && isChrome ? "Install prompt unavailable" : "Install unavailable");
      setHelpText(guidance);
      setHelpOpen(true);
      return;
    }
    setBusy(true);
    try {
      await installPrompt.prompt();
      const result = await installPrompt.userChoice;
      if (result.outcome === "accepted") setInstalled(true);
      setInstallPrompt(null);
    } finally { setBusy(false); }
  }

  return <div className="landing-install-card" id="download">
    {referralCode && <div className="landing-referral-install-note" role="status"><strong>Referral code {referralCode} saved</strong><span>Install CryptoParlay, then open it to continue registration with this referral already filled in.</span></div>}
    <div className="landing-install-copy"><span className="landing-install-icon"><Smartphone size={18} /></span><div><strong>{installed ? "CryptoParlay is installed" : "Get CryptoParlay on your phone"}</strong><small>{installed ? "Launch it from your home screen to continue." : "Install the app-like PWA directly from this page."}</small></div></div>
    <div className="landing-install-actions">
      <button type="button" className="landing-install-button" onClick={install} disabled={busy} aria-expanded={helpOpen}>
        <Download size={17} />{busy ? "Opening install..." : installed ? "How to open" : "Install CryptoParlay"}
      </button>
    </div>
    {helpOpen && <div className="landing-install-help" role="status"><strong>{helpTitle}</strong><span>{helpText}</span></div>}
  </div>;
}
