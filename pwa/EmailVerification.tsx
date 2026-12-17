"use client";

import { ClipboardEvent, FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { authRequest } from "../lib/auth-api";
import { AppPreloader } from "../components/AppPreloader";
import { AuthSuccess } from "./AuthSuccess";
import { withdrawalSecurityApi } from "../lib/withdrawal-security-api";
import { saveQuickLoginSettings } from "../lib/quick-login";

export function EmailVerificationPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [quickSetup, setQuickSetup] = useState(false);
  const [quickMethod, setQuickMethod] = useState<"pin" | "biometric">("pin");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [quickBusy, setQuickBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const pendingEmail = sessionStorage.getItem("cryptoparley-pending-email") ?? "";
    setEmail(pendingEmail);
    if (!pendingEmail) router.replace("/sign-up");
  }, [router]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setDigits((current) => current.map((item, position) => position === index ? digit : item));
    setNotice("");
    if (digit && index < 5) inputs.current[index + 1]?.focus();
  }
  function onKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !digits[index] && index > 0) inputs.current[index - 1]?.focus();
    if (event.key === "ArrowLeft" && index > 0) inputs.current[index - 1]?.focus();
    if (event.key === "ArrowRight" && index < 5) inputs.current[index + 1]?.focus();
  }
  function onPaste(event: ClipboardEvent<HTMLDivElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6).split("");
    if (!pasted.length) return;
    event.preventDefault();
    setDigits(Array.from({ length: 6 }, (_, index) => pasted[index] ?? ""));
    inputs.current[Math.min(pasted.length, 5)]?.focus();
  }
  async function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      await authRequest("verify-email", { email, code: digits.join("") });
      localStorage.removeItem("cryptoparley-app-locked");
      if (localStorage.getItem("cryptoparley-quick-login-email") !== email) localStorage.removeItem("cryptoparley-quick-login-email");
      sessionStorage.removeItem("cryptoparley-pending-email");
      setQuickSetup(true);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to verify this code. Please try again.");
    } finally { setBusy(false); }
  }
  async function resend() {
    setBusy(true);
    setNotice("");
    try {
      await authRequest("resend-otp", { email });
      setSecondsLeft(60);
      setDigits(["", "", "", "", "", ""]);
      setNotice("If your account can receive a code, a new code has been sent.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Unable to resend the code right now.");
    } finally { setBusy(false); }
  }

  if (!email) return <main className="verify-page" aria-busy="true" />;
  if (verified) return <AuthSuccess title="Email Verified!" description="Your email has been successfully verified." action="Continue to App" onContinue={() => router.replace("/dashboard")} />;
  if (quickSetup) return <main className="verify-page"><section className="verify-card auth-biometric-setup"><div className="verify-heading"><h1>Set up quick unlock</h1><p>Choose a private four-digit PIN or your device fingerprint / Face ID. The same method can authorize withdrawals.</p></div><div className="quick-login-choice"><button type="button" className={quickMethod === "pin" ? "selected" : ""} onClick={() => setQuickMethod("pin")}>4-digit PIN</button><button type="button" className={quickMethod === "biometric" ? "selected" : ""} onClick={() => setQuickMethod("biometric")}>Fingerprint / Face ID</button></div>{quickMethod === "pin" ? <div className="auth-form quick-pin-form"><label className="auth-field">Create 4-digit PIN<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} /></label><label className="auth-field">Confirm PIN<input type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4}" maxLength={4} value={confirmPin} onChange={(event) => setConfirmPin(event.target.value.replace(/\D/g, "").slice(0, 4))} /></label><button className="verify-submit" type="button" disabled={quickBusy || pin.length !== 4 || confirmPin.length !== 4} onClick={() => { if (pin !== confirmPin) { setNotice("The PINs do not match."); return; } setQuickBusy(true); setNotice(""); void authRequest("login-pin", { pin }).then(() => { saveQuickLoginSettings(email, { pinEnabled: true, biometricEnabled: false, biometricCount: 0, configured: true }); setQuickSetup(false); setVerified(true); }).catch((error) => setNotice(error instanceof Error ? error.message : "Could not save your PIN.")).finally(() => setQuickBusy(false)); }}>{quickBusy ? "Saving PIN…" : "Save PIN"}</button></div> : <button className="verify-submit" type="button" disabled={quickBusy} onClick={() => { setQuickBusy(true); setNotice(""); void withdrawalSecurityApi.registerPasskey().then((status) => { saveQuickLoginSettings(email, status); setQuickSetup(false); setVerified(true); }).catch((error) => setNotice(error instanceof Error ? error.message : "Biometric setup failed.")).finally(() => setQuickBusy(false)); }}>{quickBusy ? "Setting up…" : "Enable fingerprint / Face ID"}</button>}{notice && <p className="verify-notice" role="alert">{notice}</p>}<button className="verify-back" type="button" onClick={() => { setQuickSetup(false); setVerified(true); }}>Skip for now</button></section></main>;
  const complete = digits.every(Boolean);
  return <>{busy && <AppPreloader label="Verifying your email…" />}<main className="verify-page">
    <section className="verify-card" aria-labelledby="verify-title">
      <div className="verify-heading"><h1 id="verify-title">Verify your email</h1><p>Enter the 6-digit code we sent to</p><strong>{email}</strong></div>
      <form onSubmit={verify}>
        <div className="verify-code-inputs" onPaste={onPaste} role="group" aria-label="6-digit verification code">
          {digits.map((digit, index) => <input key={index} ref={(element) => { inputs.current[index] = element; }} aria-label={`Digit ${index + 1}`} inputMode="numeric" autoComplete={index === 0 ? "one-time-code" : "off"} pattern="[0-9]*" maxLength={1} value={digit} onChange={(event) => updateDigit(index, event.target.value)} onKeyDown={(event) => onKeyDown(index, event)} placeholder="–" />)}
        </div>
        <p className="verify-resend-caption">Your code expires in 10 minutes.</p>
        <button className="verify-submit" type="submit" disabled={!complete || busy}>{busy ? "Verifying…" : "Verify"}</button>
        {notice && <p className="verify-notice" role="status">{notice}</p>}
      </form>
      <p className="verify-resend">Didn’t receive a code? <button type="button" disabled={busy || secondsLeft > 0} onClick={resend}>{secondsLeft > 0 ? `Resend in 00:${String(secondsLeft).padStart(2, "0")}` : "Resend"}</button></p>
      <button className="verify-back" type="button" onClick={() => router.push("/sign-up")}>Back to sign up</button>
    </section>
  </main></>;
}
