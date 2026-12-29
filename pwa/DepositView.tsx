"use client";

import { ArrowLeft, ArrowRight, Check, Clipboard, Info, LoaderCircle, QrCode, Wallet, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DepositDetails, walletRequest } from '../lib/wallet-api';
import { financeRequest } from '../lib/finance-api';
import { NotificationBell } from './NotificationCenter';
import { AuthSuccess } from './AuthSuccess';

const numberFormat = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
type DepositDraft = { amount: string; step: 'amount' | 'address'; txid?: string; network?: '' | 'TRC20' | 'BEP20'; wallet?: { address: string; network: string } };
const networkCode = (value: string) => /BEP20|BSC|BINANCE.?SMART/i.test(value) ? 'BEP20' : /TRC20|TRON/i.test(value) ? 'TRC20' : value.toUpperCase();

export function DepositView({ userId }: { userId: string }) {
  const [step, setStep] = useState<'amount' | 'address'>('amount');
  const [details, setDetails] = useState<DepositDetails | null>(null);
  const [qr, setQr] = useState('');
  const [amount, setAmount] = useState('');
  const [txid, setTxid] = useState('');
  const [network, setNetwork] = useState<'' | 'TRC20' | 'BEP20'>('');
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cancellingId, setCancellingId] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submittedDepositId, setSubmittedDepositId] = useState('');
  const draftKey = userId ? `cryptoparley.deposit-draft.${userId}` : '';

  const saveDraft = (draft: DepositDraft) => { if (draftKey) try { window.localStorage.setItem(draftKey, JSON.stringify(draft)); } catch { /* Form remains available for this session. */ } };
  const clearDraft = () => { if (draftKey) try { window.localStorage.removeItem(draftKey); } catch { /* Ignore unavailable storage. */ } };

  const refresh = useCallback(async (requestedNetwork: '' | 'TRC20' | 'BEP20' = network, preferredOverride?: DepositDraft['wallet']) => {
    let preferred: DepositDraft['wallet'];
    try { preferred = preferredOverride ?? (JSON.parse(window.localStorage.getItem(draftKey) ?? 'null') as DepositDraft | null)?.wallet; } catch { /* Server can choose a wallet. */ }
    if (preferred && requestedNetwork && networkCode(preferred.network) !== requestedNetwork) preferred = undefined;
    const query = new URLSearchParams({ asset: 'USDT' });
    if (requestedNetwork) query.set('network', requestedNetwork);
    if (preferred) { query.set('wallet', preferred.address); query.set('walletNetwork', preferred.network); }
    const data = await walletRequest<DepositDetails>(`wallet/deposit-address?${query.toString()}`);
    setDetails(data);
    if (data.account.status === 'active' && data.account.address) {
      const qrcode = await import('qrcode');
      setQr(await qrcode.toDataURL(data.account.address, { width: 190, margin: 1, color: { dark: '#172033', light: '#ffffff' } }));
    } else setQr('');
    return data;
  }, [draftKey, network]);

  useEffect(() => {
    if (!draftKey) return;
    try {
      const draft = JSON.parse(window.localStorage.getItem(draftKey) ?? 'null') as Partial<DepositDraft> | null;
      if (!draft || typeof draft.amount !== 'string') return;
      setAmount(draft.amount); setTxid(draft.txid ?? ''); setNetwork(draft.network ?? '');
      if (draft.step === 'address' && Number(draft.amount) > 0) {
        setStep('address'); setLoading(true);
        refresh(draft.network ?? '', draft.wallet).then((data) => { if (data.liveDepositsDisabled) setError('Deposits are not available yet. Please contact support.'); }).catch((cause) => setError(cause instanceof Error ? cause.message : 'Could not load deposit details.')).finally(() => setLoading(false));
      }
    } catch { clearDraft(); }
  }, [draftKey, refresh]);

  useEffect(() => {
    if (step !== 'address') return;
    const timer = window.setInterval(() => refresh(network).catch(() => undefined), 20_000);
    return () => window.clearInterval(timer);
  }, [network, refresh, step]);

  async function continueToAddress() {
    if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,6})?$/.test(amount) || Number(amount) <= 0) { setError('Enter an amount greater than zero with up to 6 decimal places.'); return; }
    if (details?.minimumDeposit && Number(amount) < details.minimumDeposit) { setError(`The minimum deposit is ${details.minimumDeposit} USDT.`); return; }
    setLoading(true); setError('');
    try {
      const data = await refresh(network);
      if (data.liveDepositsDisabled) { setError('Deposits are not available yet. Please contact support.'); return; }
      if (data.minimumDeposit && Number(amount) < data.minimumDeposit) { setError(`The minimum deposit is ${data.minimumDeposit} USDT.`); return; }
      if (data.account.status !== 'active' || !data.account.address) { setError('Deposit wallet is not available right now. Please try again shortly.'); return; }
      const wallet = data.mode === 'manual' ? { address: data.account.address, network: data.depositNetwork ?? '' } : undefined;
      saveDraft({ amount, step: 'address', txid, network, wallet }); setStep('address');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not load deposit details.'); }
    finally { setLoading(false); }
  }

  async function copyAddress() {
    if (!details?.account.address) return;
    try { await navigator.clipboard.writeText(details.account.address); setCopied(true); window.setTimeout(() => setCopied(false), 1500); }
    catch { setError('Clipboard is unavailable. Select the address and copy it.'); }
  }

  async function submitDeposit() {
    if (!details || busy) return;
    if (details.liveDepositsDisabled || !details.account.address) { setError('The deposit wallet is unavailable. Please contact support.'); return; }
    setBusy(true); setError('');
    try {
      if (details.mode === 'manual') {
        const created = await financeRequest<{ id?: string; _id?: string }>('deposits', 'POST', { amount: Number(amount), destinationAddress: details.account.address, network: details.depositNetwork, ...(txid.trim() ? { txid: txid.trim() } : {}) });
        setSubmittedDepositId(created.id ?? created._id ?? '');
      }
      clearDraft(); setSubmitted(true); setTxid(''); await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not submit this deposit.'); }
    finally { setBusy(false); }
  }

  function cancelDepositDraft() {
    clearDraft();
    setAmount('');
    setTxid('');
    setNetwork('');
    setError('');
    setStep('amount');
  }

  async function cancelDeposit(id: string) {
    if (!window.confirm('Cancel this deposit request? Only cancel if you have not sent the funds. If you already sent them, contact support.')) return;
    setCancellingId(id); setError('');
    try { await financeRequest(`deposits/${encodeURIComponent(id)}`, 'DELETE'); setSubmitted(false); setSubmittedDepositId(''); setStep('address'); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not cancel this deposit request.'); }
    finally { setCancellingId(''); }
  }

  const history = details?.history ?? [];
  if (submitted) return <AuthSuccess pageClassName="dash-deposit-success-page" title="Deposit submitted" description={`${numberFormat.format(Number(amount))} USDT ${details?.mode === 'manual' ? 'is awaiting admin review. We will notify you when it is approved or rejected.' : 'will appear in your deposit history after the network confirms the transfer.'}`} action="View deposit status" onContinue={() => { setSubmitted(false); setStep('address'); window.setTimeout(() => document.getElementById('deposit-history-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }} secondaryAction={submittedDepositId ? (cancellingId ? 'Cancelling…' : 'Cancel deposit request') : undefined} onSecondary={() => { if (submittedDepositId) void cancelDeposit(submittedDepositId); }} secondaryDisabled={Boolean(cancellingId)} error={error} />;

  return <section className="dash-deposit-page">
    <a className="dash-deposit-back" href="/dashboard?view=wallet"><ArrowLeft size={17} /> Back to wallet</a>
    <div className="dash-page-heading"><div><p className="dash-kicker">WALLET</p><h1>Deposit</h1><p className="dash-subtitle">Add USDT to your CryptoParlay wallet.</p></div><NotificationBell className="dash-page-mobile-notification" size={21} /></div>
    <div className="dash-deposit-layout"><div className="dash-deposit-main">
      <aside className="dash-deposit-notice"><Info size={20} /><div><strong>{step === 'amount' ? 'Deposit USDT' : details?.mode === 'manual' ? 'Admin review' : 'Network confirmation'}</strong><p>{step === 'amount' ? 'Choose an amount to see the deposit wallet and network.' : details?.mode === 'manual' ? 'After sending, submit your transaction details. Your deposit will remain pending until an admin reviews it.' : 'Send USDT on the displayed network. Provider and blockchain confirmation are required.'}</p></div></aside>
      <div className="dash-deposit-network-choice">
        <label className="dash-deposit-label" htmlFor="deposit-network">Deposit network <span>(optional)</span></label>
        <select id="deposit-network" className="dash-deposit-network-select" value={network} onChange={(event) => { const selected = event.target.value as '' | 'TRC20' | 'BEP20'; setNetwork(selected); setDetails(null); setQr(''); setError(''); if (step === 'address') setStep('amount'); saveDraft({ amount, step: 'amount', txid, network: selected }); }}><option value="">Any network (random saved wallet)</option><option value="TRC20">TRC20</option><option value="BEP20">BEP20</option></select>
        <p className="dash-deposit-helper">{network ? `Only ${network} deposit wallets will be used.` : 'Choose a network or get a random saved deposit wallet.'}</p>
      </div>
      {step === 'amount' ? <article className="dash-panel dash-deposit-panel dash-deposit-amount-step">
        <div className="dash-panel-heading"><div><h2>Choose an amount</h2><p>Your deposit instructions appear next.</p></div></div>
        <label className="dash-deposit-label" htmlFor="deposit-amount">Amount to deposit</label>
        <div className="dash-deposit-input-wrap"><input id="deposit-amount" value={amount} inputMode="decimal" autoComplete="off" onChange={(event) => { setAmount(event.target.value); saveDraft({ amount: event.target.value, step: 'amount', network }); }} placeholder="0.00"/><span>USDT</span></div>
        <p className="dash-deposit-helper">{details?.minimumDeposit ? `Minimum deposit: ${details.minimumDeposit} USDT.` : 'Enter the amount you want to deposit.'}</p>
        <button className="dash-deposit-submit" type="button" onClick={() => void continueToAddress()} disabled={loading}>{loading ? <><LoaderCircle size={16} className="admin-loading-orbit"/> Loading instructions…</> : <>Continue <ArrowRight size={16}/></>}</button>
        {error && <p className="dash-deposit-error" role="alert">{error}</p>}
      </article> : <>
        <article className="dash-panel dash-deposit-panel">
          {details ? <>
            <div className="dash-panel-heading"><div><h2>Send your deposit</h2><p>{details.mode === 'manual' ? 'Your request will go to an admin for approval.' : 'Your transfer will be credited after network confirmation.'}</p></div></div>
            <div className="dash-deposit-amount-overview"><span>Deposit amount</span><strong>{numberFormat.format(Number(amount))} USDT</strong><p>Send this amount using the network shown below.</p></div>
            <div className="dash-deposit-address"><div className="dash-deposit-address-icon"><Wallet size={21}/></div><div><small>DEPOSIT ADDRESS</small><strong>{details.account.address}</strong><span>Network: {details.depositNetwork || details.account.network} · Asset: USDT</span></div><button type="button" onClick={() => void copyAddress()}>{copied ? <Check size={17}/> : <Clipboard size={17}/>} {copied ? 'Copied' : 'Copy'}</button></div>
            {qr && <div className="dash-deposit-qr"><img src={qr} alt="QR code for your USDT deposit address"/><span><QrCode size={15}/> Scan to copy address</span></div>}
            {details.mode === 'manual' && <>
              {details.depositInstructions && <p className="dash-deposit-helper">{details.depositInstructions}</p>}
              <label className="dash-deposit-label" htmlFor="deposit-txid">Transaction hash <span>(optional)</span></label>
              <div className="dash-deposit-input-wrap"><input id="deposit-txid" value={txid} onChange={(event) => { setTxid(event.target.value); saveDraft({ amount, step: 'address', txid: event.target.value, network, wallet: { address: details.account.address, network: details.depositNetwork ?? '' } }); }} placeholder="Paste transaction hash if available" autoComplete="off"/></div>
            </>}
            <button className="dash-deposit-submit" type="button" onClick={() => void submitDeposit()} disabled={busy}>{busy ? <><LoaderCircle size={16} className="admin-loading-orbit"/> Submitting…</> : details.mode === 'manual' ? 'I have sent it' : 'Confirm transfer'}</button>
            <button className="dash-deposit-cancel dash-deposit-cancel-draft" type="button" onClick={cancelDepositDraft} disabled={busy}><X size={14}/> Cancel deposit</button>
          </> : <div className="dash-deposit-loading"><LoaderCircle className="admin-loading-orbit" size={21}/> Loading deposit details…</div>}
        </article>
        {error && <p className="dash-deposit-error" role="alert">{error}</p>}
        <article id="deposit-history-section" className="dash-panel dash-deposit-panel"><div className="dash-panel-heading"><div><h2>Deposit history</h2><p>Track submitted deposits and their review status.</p></div></div>{history.length ? history.map((item) => <div className="dash-activity-row" key={item.id}><span className={`dash-activity-icon ${item.status === 'confirmed' || item.status === 'approved' ? 'in' : ''}`}><ArrowLeft size={17}/></span><span className="dash-activity-main"><b>{numberFormat.format(Number(item.amount))} USDT deposit</b><small>{item.description}</small></span><span className="dash-activity-amount"><b className={`dash-status-label ${item.status === 'confirmed' || item.status === 'approved' ? 'approved' : item.status === 'failed' || item.status === 'rejected' || item.status === 'reconciliation_failed' ? 'rejected' : item.status === 'cancelled' ? 'neutral' : 'review'}`}>{item.status.replaceAll('_', ' ')}</b><small>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</small>{item.status === 'pending_review' && <button className="dash-deposit-cancel" type="button" onClick={() => void cancelDeposit(item.id)} disabled={Boolean(cancellingId)}>{cancellingId === item.id ? <LoaderCircle size={13} className="admin-loading-orbit"/> : <X size={13}/>} Cancel request</button>}</span></div>) : <p className="dash-deposit-helper">No deposits yet.</p>}</article>
      </>}
    </div>
    <aside className="dash-panel dash-deposit-status"><span className="dash-overline">DEPOSIT PROGRESS</span><h2>{step === 'amount' ? 'Three simple steps' : 'Request status'}</h2><div className="dash-deposit-timeline"><div className={step === 'amount' ? 'current' : 'completed'}><i>{step === 'amount' ? '1' : <Check size={13}/>}</i><span><strong>Choose amount</strong><small>Enter the USDT amount you plan to add.</small></span></div><div className={step === 'address' ? 'current' : ''}><i>2</i><span><strong>Send USDT</strong><small>Use the address and network shown.</small></span></div><div><i>3</i><span><strong>{details?.mode === 'manual' ? 'Admin review' : 'Network confirmation'}</strong><small>{details?.mode === 'manual' ? 'We will notify you when your request is reviewed.' : 'Funds appear after the provider confirms transfer.'}</small></span></div></div></aside>
    </div>
  </section>;
}
