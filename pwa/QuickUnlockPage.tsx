"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Fingerprint, KeyRound } from "lucide-react";
import { authRequest } from "../lib/auth-api";
import { signInWithBiometrics } from "../lib/login-passkey-api";
import { AppPreloader } from "../components/AppPreloader";
import { clearAppClosedAt } from "../lib/referral-install";
import { getQuickLoginSettings } from "../lib/quick-login";

export function QuickUnlockPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [methods, setMethods] = useState({ pin: false, biometric: false });
  useEffect(() => {
    const saved = localStorage.getItem("cryptoparley-quick-login-email") || "";
    setEmail(saved);
    setMethods(getQuickLoginSettings());
    if (!saved) router.replace("/sign-in");
  }, [router]);
  function unlocked() {
    localStorage.removeItem("cryptoparley-app-locked");
    localStorage.setItem("cryptoparley-app-last-active", String(Date.now()));
    clearAppClosedAt();
    router.replace("/dashboard");
  }
  async function unlockWithPin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      await authRequest("signout", {});
      await authRequest("signin-passcode", { email, passcode: pin });
      unlocked();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Could not unlock your account."); }
    finally { setBusy(false); }
  }
  async function unlockWithBiometrics() {
    setBusy(true); setNotice("");
    try {
      await authRequest("signout", {});
      await signInWithBiometrics(email);
      unlocked();
    } catch (error) { setNotice(error instanceof Error ? error.message : "Biometric unlock failed."); }
    finally { setBusy(false); }
  }
  return <>{busy && <AppPreloader label="Unlocking CryptoParlay..." />}<main className="auth-page auth-page-login"><section className="auth-card auth-card-login quick-unlock-card"><div className="auth-heading"><h1>Welcome back</h1><p>Unlock your CryptoParlay session</p></div>{methods.pin && <form className="auth-form" onSubmit={(event) => void unlockWithPin(event)}><div className="auth-field"><label htmlFor="quick-unlock-pin">4-digit PIN</label><input id="quick-unlock-pin" type="password" inputMode="numeric" autoComplete="current-password" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="Enter your PIN" required /></div>{notice && <p className="auth-notice" role="alert">{notice}</p>}<button className="auth-submit" type="submit" disabled={busy || pin.length !== 4}><KeyRound size={17}/> Unlock with PIN</button></form>}{methods.pin && methods.biometric && <div className="quick-unlock-divider"><span>or</span></div>}{methods.biometric && <><button className="auth-biometric-button" type="button" disabled={busy} onClick={() => void unlockWithBiometrics()}><Fingerprint size={19}/> Unlock with fingerprint / Face ID</button>{notice && !methods.pin && <p className="auth-notice" role="alert">{notice}</p>}</>}<button className="auth-text-button quick-full-login" type="button" onClick={async () => { setBusy(true); try { await authRequest("signout", {}); } finally { localStorage.removeItem("cryptoparley-app-locked"); localStorage.removeItem("cryptoparley-quick-login-email"); localStorage.removeItem("cryptoparley-quick-login-methods"); clearAppClosedAt(); router.replace("/sign-in"); setBusy(false); } }}>Use email and password instead</button><small className="quick-unlock-email">{email}</small></section></main></>;
}
