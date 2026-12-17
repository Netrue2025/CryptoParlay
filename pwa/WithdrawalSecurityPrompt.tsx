"use client";

import { Fingerprint, KeyRound, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { withdrawalSecurityApi, WithdrawalSecurityStatus } from '../lib/withdrawal-security-api';

export function WithdrawalSecurityPrompt({ onComplete }: { onComplete: (status: WithdrawalSecurityStatus) => void }) {
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function savePin(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try { onComplete(await withdrawalSecurityApi.setPin(pin)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save your PIN.'); }
    finally { setBusy(false); }
  }
  async function registerPasskey() {
    setBusy(true); setError('');
    try { onComplete(await withdrawalSecurityApi.registerPasskey()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Device verification could not be enabled.'); }
    finally { setBusy(false); }
  }
  return <div className="dash-modal-layer dash-security-required" role="presentation"><section className="dash-modal-card dash-withdraw-security-card" role="dialog" aria-modal="true" aria-labelledby="withdraw-security-title">
    <header><span className="dash-modal-icon"><ShieldCheck size={20}/></span></header><h2 id="withdraw-security-title">Secure your account</h2><p>Use the same four-digit app PIN or device biometrics to unlock the app and authorize withdrawals.</p>
    <button type="button" className="dash-security-biometric" disabled={busy} onClick={() => void registerPasskey()}><Fingerprint size={19}/><span><strong>Enable fingerprint / Face ID</strong><small>Use this device to unlock and approve withdrawals</small></span>{busy ? <LoaderCircle size={17} className="admin-loading-orbit"/> : null}</button>
    <div className="dash-security-divider"><span>or set your app PIN</span></div>
    <form onSubmit={(event) => void savePin(event)}><label className="dash-deposit-label" htmlFor="first-withdrawal-pin">Four-digit app PIN</label><input id="first-withdrawal-pin" className="dash-security-pin-input" type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="Enter 4 digits" required/><button className="dash-modal-primary dash-security-save" type="submit" disabled={busy || pin.length !== 4}>{busy ? <LoaderCircle size={17} className="admin-loading-orbit"/> : <KeyRound size={17}/>} Set app PIN</button></form>
    {error && <p className="dash-withdraw-inline-error" role="alert">{error}</p>}<p className="dash-security-privacy">Your PIN is stored as a secure hash. Device biometrics remain on your device.</p>
  </section></div>;
}
