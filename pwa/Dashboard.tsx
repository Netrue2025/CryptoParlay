"use client";

import {
  ArrowDownLeft, ArrowLeftRight, ArrowRight, ArrowUp, ArrowUpRight, Award, ChartNoAxesColumnIncreasing, Check, ChevronDown, Clock3, Copy, Ellipsis, Eye, EyeOff, Fingerprint, Gift, KeyRound, LockKeyhole, Moon, Sun,
  CircleHelp, Crown, Gem, Headphones, Home, LogOut, Medal, Menu, ReceiptText, ScrollText, Settings, ShieldCheck, CalendarDays,
  Sparkles, Users, Wallet, WalletCards, X, Zap, User, Plus, Link2, Share2, UserPlus, Coins, Repeat2,
} from "lucide-react";
import { type MouseEvent as ReactMouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { BtcMarketChart } from "../components/BtcMarketChart";
import { DepositView } from "./DepositView";
import { WithdrawalView } from "./WithdrawalView";
import { authRequest, AuthUser } from "../lib/auth-api";
import { AppPreloader } from "../components/AppPreloader";
import loadingStyles from "../components/AppPreloader.module.css";
import { financeRequest, financeStatusLabel, financeStatusTone, FinanceSummary, FinanceTransaction } from "../lib/finance-api";
import { NotificationBell, NotificationProvider, NotificationsPage } from "./NotificationCenter";
import { referralRequest, ReferralOverview } from "../lib/referral-api";
import { CopyTradeSignal, TradeDashboard, TradePosition, tradeRequest } from "../lib/trading-api";
import { withdrawalScheduleLabel } from "../lib/withdrawal-schedule";
import { SupportChat } from "./SupportChat";
import { WithdrawalSecurityPrompt } from "./WithdrawalSecurityPrompt";
import { withdrawalSecurityApi, WithdrawalSecurityStatus } from "../lib/withdrawal-security-api";
import { saveQuickLoginSettings } from "../lib/quick-login";
import { siteConfig } from "../config/site";
import { clearAppClosedAt, markAppClosed } from "../lib/referral-install";

const navItems = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "markets", label: "Markets", icon: ChartNoAxesColumnIncreasing },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "trading", label: "Copy trading", icon: Zap },
  { id: "referrals", label: "Referrals", icon: Users },
  { id: "levels", label: "My level", icon: Award },
  { id: "transactions", label: "Transactions", icon: ReceiptText },
];
const formatView = (id: string) => navItems.find((item) => item.id === id)?.label ?? (id === "help" ? "Help & support" : id === "notifications" ? "Notifications" : id === "deposit" ? "Deposit" : id === "withdraw" ? "Withdraw" : "Settings");
const validViews = new Set([...navItems.map(({ id }) => id), "settings", "help", "deposit", "withdraw", "notifications"]);
const normalizeView = (value: string | null | undefined) => value && validViews.has(value) ? value : "overview";
const money = (amount: number) => `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 })}`;
const formatLockTerm = (days: number) => { const minutes = Math.max(1, Math.round(days * 1440)); const wholeDays = Math.floor(minutes / 1440); const hours = Math.floor((minutes % 1440) / 60); const remainingMinutes = minutes % 60; return [wholeDays ? `${wholeDays}d` : "", hours ? `${hours}h` : "", remainingMinutes ? `${remainingMinutes}m` : ""].filter(Boolean).join(" "); };
const emptyFinance: FinanceSummary = { balances: { trading: 0, referral: 0, availableTrading: 0, maturedPrincipal: 0, availableMaturedPrincipal: 0, lockedCapital: 0, nextCapitalUnlockAt: null, capitalLockDays: 60, availableReferral: 0, totalProfitEarned: 0, availableProfit: 0 }, dailyPnl: 0, transactions: [] };

function BalanceAmount({ amount, decimals = 8 }: { amount: number; decimals?: number }) {
  return <>${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: decimals })}</>;
}

function Brand() {
  return <a href="/dashboard" className="dash-brand" aria-label="CryptoParlay home"><span className="brand-icon-crop"><img src="/cryptoparley-logo.png" alt="" /></span><span className="dash-brand-name"><span>Crypto</span><b>Parlay</b></span></a>;
}

function NavLinks({ active, onNavigate }: { active: string; onNavigate?: () => void }) {
  return <nav className="dash-nav" aria-label="Main navigation">
    <p className="dash-nav-label">Workspace</p>
    {navItems.map(({ id, label, icon: Icon }) => <a key={id} href={id === "overview" ? "/dashboard" : `/dashboard?view=${id}`} className={`dash-nav-link ${active === id ? "active" : ""}`} aria-current={active === id ? "page" : undefined} onClick={onNavigate}><Icon size={19} strokeWidth={1.9} /><span>{label}</span></a>)}
    <p className="dash-nav-label dash-nav-label-bottom">Account</p>
    <a href="/dashboard?view=settings" className={`dash-nav-link ${active === "settings" ? "active" : ""}`} aria-current={active === "settings" ? "page" : undefined} onClick={onNavigate}><Settings size={19} strokeWidth={1.9} /><span>Settings</span></a>
    <a href="/dashboard?view=help" className={`dash-nav-link ${active === "help" ? "active" : ""}`} aria-current={active === "help" ? "page" : undefined} onClick={onNavigate}><CircleHelp size={19} strokeWidth={1.9} /><span>Help & support</span></a>
  </nav>;
}

function PageHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return <div className="dash-page-heading"><div><p className="dash-kicker">YOUR ACCOUNT</p><h1>{title}</h1><p className="dash-subtitle">{subtitle}</p></div><NotificationBell className="dash-page-mobile-notification" size={21} /></div>;
}

function BalanceLockInfo({ days = 60 }: { days?: number }) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState({ left: 12, top: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const show = () => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ left: Math.max(12, Math.min(rect.left, window.innerWidth - 276)), top: rect.bottom + 8 });
    setOpen(true);
  };
  return <span className="dash-balance-lock-info" onMouseEnter={show} onMouseLeave={() => setOpen(false)} onFocus={show} onBlur={() => setOpen(false)}><button ref={buttonRef} type="button" aria-label="About the investment lock" aria-expanded={open} onClick={() => open ? setOpen(false) : show()}><LockKeyhole size={14} /></button>{open && <span role="tooltip" style={{ left: position.left, top: position.top }}>Principal returns from a trade enter the account-wide {days}-day withdrawal lock. Locked main-balance funds remain available to join trades and become withdrawable after the lock matures.</span>}</span>;
}

function TradeSessionCard({ onJoinLiveTrade }: { onJoinLiveTrade: (trade: CopyTradeSignal) => void }) {
  const [dashboard, setDashboard] = useState<TradeDashboard>({ openTrades: [], nextTrade: null, positions: [], withdrawalSettings: { withdrawalDays: [1, 3, 5], withdrawalWindowStart: "09:00", withdrawalWindowEnd: "17:00", withdrawalTimezone: "Africa/Lagos" } });
  useEffect(() => { let active = true; const load = () => tradeRequest<TradeDashboard>("me").then((data) => { if (active) setDashboard(data); }).catch(() => undefined); void load(); const timer = window.setInterval(load, 30_000); return () => { active = false; window.clearInterval(timer); }; }, []);
  const live = dashboard.openTrades[0];
  const next = dashboard.nextTrade;
  const date = (value?: string) => { if (!value) return "Time to be announced"; const parsed = new Date(value); return Number.isNaN(parsed.getTime()) ? "Time to be announced" : parsed.toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); };
  const cardContent = <><span className="dash-trading-info-icon"><CalendarDays size={20} /></span><span className="dash-trading-info-copy"><span>{live ? "Trading now · Join this trade" : "Next Trading Session"}</span><strong>{live ? `${live.title} | ${live.pair}` : next ? `${next.title} | ${next.pair}` : "No session scheduled"}</strong><small>{live ? `Live | ${live.roiPercent}% ROI | ${formatLockTerm(live.lockDays)} term` : next ? `${date(next.startsAt)}${next.endsAt ? ` - ${date(next.endsAt)}` : ""}` : "Check back for the next scheduled trade."}</small></span><span className={`dash-trading-info-status ${live ? "live" : "upcoming"}`}><i />{live ? "Live" : next ? "Upcoming" : "Info"}</span></>;
  return live
    ? <button type="button" className="dash-trading-info live" onClick={() => onJoinLiveTrade(live)} aria-label={`Join live trade ${live.title}, ${live.pair}`}>{cardContent}</button>
    : <article className="dash-trading-info upcoming">{cardContent}</article>;
}

function ActivityList({ transactions = [] }: { transactions?: FinanceTransaction[] }) {
  if (!transactions.length) return <p className="dash-deposit-helper">No account activity yet.</p>;
  return <div className="dash-activity-list">{transactions.map((item) => <div className="dash-activity-row" key={item.id}>
    <span className={`dash-activity-icon ${item.type === "deposit" ? "in" : "out"}`} aria-hidden="true">{item.type === "deposit" ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}</span>
    <span className="dash-activity-main"><b>{item.type === "deposit" ? "Deposit" : "Withdrawal"}</b><small>{item.network} - {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}</small></span>
    <span className="dash-activity-amount"><b className={item.type === "deposit" ? "in" : "out"}>{item.type === "deposit" ? "+" : "-"}{money(item.amount)}</b><small className={`dash-status-label ${financeStatusTone(item.status)}`}>{financeStatusLabel(item.status)}</small></span>
  </div>)}</div>;
}

function Overview({ email, name, profilePictureUrl, finance, onBalanceUpdated, onMore, onJoinLiveTrade }: { email: string; name: string; profilePictureUrl: string; finance: FinanceSummary; onBalanceUpdated: () => void; onMore: () => void; onJoinLiveTrade: (trade: CopyTradeSignal) => void }) {
  return <>
    <MobileHome email={email} name={name} profilePictureUrl={profilePictureUrl} finance={finance} onBalanceUpdated={onBalanceUpdated} onMore={onMore} onJoinLiveTrade={onJoinLiveTrade} />
    <div className="dash-desktop-overview">
    <PageHeading title="Your overview" subtitle="A quick look at your wallet and trading activity." />
    <section className="dash-stat-grid" aria-label="Account summary">
      <article className="dash-balance-card"><div className="dash-balance-top"><span>Investment balance <BalanceLockInfo days={finance.balances.capitalLockDays} /></span><Wallet size={19} /></div><strong><BalanceAmount amount={finance.balances.availableTrading} /></strong><small className={`dash-daily-pnl ${(finance.dailyPnl ?? 0) >= 0 ? "positive" : "negative"}`}>24h P&amp;L <b>{(finance.dailyPnl ?? 0) >= 0 ? "+" : "−"}{money(Math.abs(finance.dailyPnl ?? 0))}</b></small><div className="dash-balance-footer"><span>Referral {money(finance.balances.availableReferral)}</span><span>Matured {money(finance.balances.availableMaturedPrincipal ?? 0)}</span></div><div className="dash-balance-actions"><a href="/dashboard?view=deposit"><Plus size={14} /> Deposit</a><a href={"/dashboard?view=withdraw&wallet=trading"}><ArrowUpRight size={14} /> Withdraw</a></div></article>
      <article className="dash-stat-card dash-balance-stat"><span className="dash-stat-icon teal"><Users size={19} /></span><small>Referral earnings</small><strong><BalanceAmount amount={finance.balances.availableReferral} /></strong><span className="dash-stat-caption">Available referral balance</span><a href="/dashboard?view=referrals">View referrals <ArrowRight size={14} /></a></article>
      <a className="dash-stat-card dash-balance-stat dash-balance-stat-link" href="/dashboard?view=withdraw&wallet=profit#profit-withdraw-section"><span className="dash-stat-icon blue"><Zap size={19} /></span><small>Total profit earned</small><strong><BalanceAmount amount={finance.balances.availableProfit ?? 0} decimals={2} /></strong><span className="dash-stat-caption">Available to withdraw</span><span className="dash-stat-link-label">Withdraw profit <ArrowRight size={14} /></span></a>
      <article className="dash-stat-card"><span className="dash-stat-icon violet"><Award size={19} /></span><small>Membership level</small><strong>{finance.membership?.level ?? "Blue"}</strong><span className="dash-stat-caption">Your current level</span><a href="/dashboard?view=levels">View level <ArrowRight size={14} /></a></article>
    </section>

    <TradeSessionCard onJoinLiveTrade={onJoinLiveTrade} />

    <section className="dash-content-grid">
      <article className="dash-panel dash-activity-panel"><div className="dash-panel-heading"><div><h2>Recent activity</h2><p>Latest wallet updates</p></div><a href="/dashboard?view=transactions">All activity <ArrowRight size={15} /></a></div><ActivityList transactions={finance.transactions.slice(0, 3)} /></article>
      <article className="dash-panel dash-signals-panel"><div className="dash-panel-heading"><div><h2>Copy trading</h2><p>Your active strategies</p></div><span className="dash-soft-count">0 active</span></div>
        <p className="dash-deposit-helper">No active copy-trading strategies.</p>
        <a className="dash-panel-link" href="/dashboard?view=trading">Manage strategies <ArrowRight size={15} /></a>
      </article>
    </section>
    <div className="dash-disclosure"><ShieldCheck size={17} /><span>Copy trading involves risk, including the potential loss of funds. Past performance does not guarantee future results.</span></div>
    </div>
  </>;
}

function MobileHome({ email, name, profilePictureUrl, finance, onBalanceUpdated, onMore, onJoinLiveTrade }: { email: string; name: string; profilePictureUrl: string; finance: FinanceSummary; onBalanceUpdated: () => void; onMore: () => void; onJoinLiveTrade: (trade: CopyTradeSignal) => void }) {
  const firstName = name.split(/\s+/)[0] || email.split("@")[0]?.split(/[._-]/)[0] || "there";
  const initials = firstName.slice(0, 1).toUpperCase();
  const timeAgo = (value?: string) => {
    if (!value) return "Just now";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const minutes = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60_000));
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
  };
  const [balanceHidden, setBalanceHidden] = useState(false);
  const dailyPnl = finance.dailyPnl ?? 0;
  const currentBalance = finance.balances.availableTrading;
  const pnlPercent = currentBalance > 0 ? Math.abs(dailyPnl / currentBalance * 100) : null;
  return <section className="dash-mobile-home" aria-label="Home overview">
    <header className="dash-mobile-greeting"><p className="dash-welcome-greeting">Welcome back, <strong>{firstName}</strong> <span aria-hidden="true">😊</span></p><div className="dash-mobile-greeting-actions"><NotificationBell className="dash-mobile-notification" size={22} /><a href="/dashboard?view=settings" className="dash-mobile-profile" aria-label="Open profile"><ProfileAvatar url={profilePictureUrl} initials={initials}/></a></div></header>
    <article className="dash-mobile-balance">
      <div className="dash-mobile-balance-head"><span>Total Balance <button type="button" className="dash-balance-visibility" onClick={() => setBalanceHidden((hidden) => !hidden)} aria-label={balanceHidden ? "Show balance" : "Hide balance"}>{balanceHidden ? <EyeOff size={15} /> : <Eye size={15} />}</button><BalanceLockInfo days={finance.balances.capitalLockDays} /></span></div>
      <strong>{balanceHidden ? "••••••••" : <>${finance.balances.availableTrading.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</>}</strong>
      <svg className="dash-mobile-balance-chart" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="balance-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#00A86B" stopOpacity=".22" /><stop offset="54%" stopColor="#F4B400" stopOpacity=".11" /><stop offset="100%" stopColor="#EF4444" stopOpacity="0" /></linearGradient><linearGradient id="balance-chart-line" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#EF4444" /><stop offset="42%" stopColor="#F4B400" /><stop offset="100%" stopColor="#00A86B" /></linearGradient></defs><path className="fill" d="M0 88 17 80 30 82 46 68 57 73 69 60 81 62 94 48 106 56 118 40 128 44 140 31 150 39 162 20 174 25 187 7 200 10V100H0Z" /><path className="line" d="M0 88 17 80 30 82 46 68 57 73 69 60 81 62 94 48 106 56 118 40 128 44 140 31 150 39 162 20 174 25 187 7 200 10" /></svg>
      <small className={`dash-daily-pnl ${(dailyPnl ?? 0) >= 0 ? "positive" : "negative"}`}><span aria-hidden="true">{dailyPnl >= 0 ? "▲" : "▼"}</span> {pnlPercent === null ? money(Math.abs(dailyPnl)) : `${dailyPnl >= 0 ? "+" : "−"}${pnlPercent.toFixed(1)}%`}</small>
      <div className="dash-mobile-balance-actions"><a href="/dashboard?view=deposit"><Plus size={15}/>Deposit</a><a href="/dashboard?view=withdraw&wallet=trading"><ArrowUpRight size={15}/>Withdraw</a></div>
    </article>
    <TradeSessionCard onJoinLiveTrade={onJoinLiveTrade} />
    <nav className="dash-mobile-quick-actions" aria-label="Quick actions"><a href="/dashboard?view=trading"><span><ArrowLeftRight size={24} /></span>Trade</a><a href="/dashboard?view=referrals"><span><Gift size={24} /></span>Earn</a><button type="button" onClick={onMore}><span><Ellipsis size={25} /></span>More</button></nav>
    <div className="dash-mobile-summary">
      <a href="/dashboard?view=referrals" className="dash-mobile-balance-summary"><span className="dash-mobile-summary-icon"><Users size={17} /></span><small>Referral earnings</small><strong><BalanceAmount amount={finance.balances.availableReferral} /></strong><span className="dash-mobile-summary-action">View referral <ArrowRight size={13}/></span></a>
      <a href="/dashboard?view=withdraw&wallet=profit#profit-withdraw-section" className="dash-mobile-balance-summary"><span className="dash-mobile-summary-icon"><Zap size={17} /></span><small>Total profit earned</small><strong><BalanceAmount amount={finance.balances.availableProfit ?? 0} decimals={2} /></strong><span className="dash-mobile-summary-action">Withdraw profit <ArrowRight size={13}/></span></a>
    </div>
    <BtcMarketChart availableBalance={finance.balances.availableTrading} onBalanceUpdated={onBalanceUpdated} />
    <article className="dash-mobile-activity"><div><h2>Recent Activity</h2><a href="/dashboard?view=transactions">View all <ArrowRight size={14} /></a></div>{finance.transactions.length ? finance.transactions.slice(0, 3).map((item) => <div className="dash-mobile-activity-row" key={item.id}><span className={`dash-mobile-activity-icon ${item.type === "withdrawal" ? "out" : "in"}`}>{item.type === "deposit" ? <ArrowUp size={17} /> : <ArrowDownLeft size={17} />}</span><span><b>{item.type === "deposit" ? "Deposit" : "Withdrawal"}</b><small className={`dash-status-label ${financeStatusTone(item.status)}`}>{financeStatusLabel(item.status)}</small></span><strong className={item.type === "deposit" ? "in" : "out"}>{item.type === "deposit" ? "+" : "-"}{money(item.amount)}<small>{timeAgo(item.createdAt)}</small></strong></div>) : <p className="dash-empty-activity">No recent activity yet.</p>}</article>
    <p className="dash-mobile-disclosure">Account balances update after approved transactions.</p>
  </section>;
}
function WalletView({ finance }: { finance: FinanceSummary }) {
  const nextUnlock = finance.balances.nextCapitalUnlockAt ? new Date(finance.balances.nextCapitalUnlockAt) : null;
  return <section className="dash-wallet-page">
    <PageHeading title="Wallet" subtitle="A clear view of your funds, deposits, and withdrawals." />
    <div className="dash-wallet-actions dash-wallet-primary-actions">
      <a className="dash-wallet-primary-action" href="/dashboard?view=deposit"><span><ArrowDownLeft size={19}/></span><b>Deposit</b><small>Add funds to your account</small><ArrowRight className="dash-wallet-action-arrow" size={16}/></a>
      <a className="dash-wallet-secondary-action" href="/dashboard?view=withdraw"><span><ArrowUpRight size={19}/></span><b>Withdraw</b><small>Request an eligible withdrawal</small><ArrowRight className="dash-wallet-action-arrow" size={16}/></a>
    </div>
    <article className="dash-wallet-investment-card">
      <div className="dash-wallet-investment-top"><span className="dash-wallet-card-icon"><WalletCards size={20}/></span><span><small>INVESTMENT BALANCE</small><b>Available to trade</b></span><a href="/dashboard?view=trading">Go to trades <ArrowRight size={14}/></a></div>
      <strong className="dash-wallet-investment-value">{money(finance.balances.availableTrading)}</strong>
      <p>Your investment balance stays available for joining trades. Returned principal follows the account withdrawal lock.</p>
      <div className="dash-wallet-investment-breakdown"><span><small>Matured principal</small><b>{money(finance.balances.availableMaturedPrincipal ?? 0)}</b><em>Eligible to withdraw</em></span><span><small>Still locked</small><b>{money(finance.balances.lockedCapital ?? 0)}</b><em>Still available to trade</em></span></div>
      {nextUnlock && <div className="dash-wallet-next-unlock"><Clock3 size={15}/><span>Next principal unlock</span><b>{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(nextUnlock)}</b></div>}
    </article>
    <div className="dash-wallet-summary-grid">
      <article className="dash-wallet-summary-card"><span className="dash-wallet-summary-icon referral"><Users size={18}/></span><div><small>Referral balance</small><strong>{money(finance.balances.availableReferral)}</strong><a href="/dashboard?view=referrals">View earnings <ArrowRight size={13}/></a></div></article>
      <article className="dash-wallet-summary-card"><span className="dash-wallet-summary-icon profit"><Sparkles size={18}/></span><div><small>Available profit</small><strong>{money(finance.balances.availableProfit ?? 0)}</strong><a href="/dashboard?view=withdraw&wallet=profit">Withdrawal details <ArrowRight size={13}/></a></div></article>
    </div>
    <aside className="dash-wallet-guidance"><span><LockKeyhole size={17}/></span><div><strong>When can I withdraw?</strong><p>Withdrawals depend on your eligible balance and the account withdrawal schedule. Every request is reviewed before processing.</p></div><a href="/dashboard?view=withdraw">Review rules <ArrowRight size={14}/></a></aside>
    <article className="dash-panel dash-full-panel dash-wallet-activity"><div className="dash-panel-heading"><div><h2>Recent wallet activity</h2><p>Your latest deposit and withdrawal requests</p></div><a href="/dashboard?view=transactions">All transactions <ArrowRight size={15}/></a></div><ActivityList transactions={finance.transactions.slice(0, 5)} /></article>
  </section>;
}

function MarketsView({ balance, onBalanceUpdated }: { balance: number; onBalanceUpdated: () => void }) {
  return <><PageHeading title="Markets" subtitle="Live crypto prices and market movement." /><BtcMarketChart availableBalance={balance} onBalanceUpdated={onBalanceUpdated} /></>;
}

function TradingView({ balance, onBalanceUpdated, initialTradeToJoin, onJoinRequestHandled }: { balance: number; onBalanceUpdated: () => void; initialTradeToJoin: CopyTradeSignal | null; onJoinRequestHandled: () => void }) {
  const [dashboard, setDashboard] = useState<TradeDashboard>({ openTrades: [], nextTrade: null, positions: [], withdrawalSettings: { withdrawalDays: [1, 3, 5], withdrawalWindowStart: "09:00", withdrawalWindowEnd: "17:00", withdrawalTimezone: "Africa/Lagos" } });
  const [pendingTrade, setPendingTrade] = useState<CopyTradeSignal | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const refresh = async () => { try { setDashboard(await tradeRequest<TradeDashboard>("me")); setError(""); } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not load copy trades."); } finally { setLoading(false); } };
  useEffect(() => { void refresh(); const timer = window.setInterval(() => void refresh(), 30_000); return () => window.clearInterval(timer); }, []);
  useEffect(() => {
    if (!initialTradeToJoin || loading) return;
    const liveTrade = dashboard.openTrades.find((trade) => trade.id === initialTradeToJoin.id);
    if (liveTrade) setPendingTrade(liveTrade);
    onJoinRequestHandled();
  }, [initialTradeToJoin, dashboard.openTrades, loading, onJoinRequestHandled]);
  const moneyValue = (value: number) => `$${Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 8 })}`;
  const dateValue = (value: string) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
  const perform = async (key: string, action: () => Promise<unknown>, success: string) => {
    setBusy(key); setError(""); setNotice("");
    try { await action(); setNotice(success); await refresh(); onBalanceUpdated(); return true; }
    catch (cause) { setError(cause instanceof Error ? cause.message : "The trade action could not be completed."); return false; }
    finally { setBusy(""); }
  };
  const projectedReturn = (trade: CopyTradeSignal) => {
    const start = new Date(trade.startsAt).getTime(), end = new Date(trade.endsAt).getTime();
    const duration = Math.max(1, end - start), remaining = Math.max(0, end - Math.max(Date.now(), start));
    return balance * trade.roiPercent / 100 * remaining / duration;
  };
  const confirmJoin = async () => {
    if (!pendingTrade) return;
    const joined = await perform(pendingTrade.id, () => tradeRequest(`${pendingTrade.id}/join`, "POST", {}), "Trade joined with your full available investment balance.");
    if (joined) setPendingTrade(null);
  };
  const participationBySignal = new Map(dashboard.positions.map((position) => [position.signalId, position]));
  return <><PageHeading title="Copy trading" subtitle="Choose a live trade, review the terms, and decide when to stop copying." />
    <section className="dash-trade-wallet"><span><Wallet size={19}/></span><div><small>Available to invest</small><strong>{moneyValue(balance)}</strong></div><a href="/dashboard?view=wallet">View wallet <ArrowRight size={14}/></a></section>
    <div className="dash-trade-disclosure"><ShieldCheck size={17}/><span>ROI is a platform projection and is not guaranteed. Stopping or completing a trade returns principal to your investment balance, where it follows the account-wide capital lock. Profit withdrawals follow {withdrawalScheduleLabel(dashboard.withdrawalSettings)} and require all your trades to be closed.</span></div>
    {error && <p className="dash-notification-error" role="alert">{error}</p>}{notice && <p className="dash-trade-success" role="status"><Check size={15}/>{notice}</p>}
    <section className="dash-trade-section"><div className="dash-trade-section-heading"><div><p>LIVE NOW</p><h2>Available to copy</h2></div><span>{dashboard.openTrades.length} {dashboard.openTrades.length === 1 ? "trade" : "trades"}{dashboard.openTrades.length > 1 ? " · swipe to see more" : ""}</span></div>
      {loading ? <article className="dash-panel dash-trade-empty">Loading live trades...</article> : dashboard.openTrades.length ? <div className="dash-trade-grid">{dashboard.openTrades.map((trade: CopyTradeSignal) => {
        const position = trade.participation ?? participationBySignal.get(trade.id);
        return <article className="dash-trade-card" key={trade.id}><div className="dash-trade-card-top"><span className="dash-trade-pair-icon"><Zap size={18}/></span><span className="dash-trade-live"><i/>Live</span></div><p className="dash-trade-pair">{trade.pair}</p><h3>{trade.title}</h3><div className="dash-trade-terms"><div><small>Configured ROI</small><strong>{trade.roiPercent}%</strong><span>over full session</span></div><div><small>Session duration</small><strong>{formatLockTerm(trade.lockDays)}</strong><span>from scheduled start</span></div></div>
          <div className="dash-trade-mini-details"><span>Entry range</span><strong>{moneyValue(trade.minimumInvestment)} - {moneyValue(trade.maximumInvestment)}</strong></div>
          {position ? <div className={`dash-trade-joined ${position.status}`}><div><strong>{position.status === "active" ? "You're copying this trade" : position.status === "closed_loss" ? "Trade closed at a loss" : position.status === "stopped" ? "Copying stopped" : "Trade matured"}</strong><small>{moneyValue(position.principal)} principal{position.status === "closed_loss" ? `  |  Loss ${moneyValue(position.lossAmount ?? 0)}` : position.principalReturnedAt ? "  |  Principal returned" : `  |  Matures ${dateValue(position.maturesAt)}`}</small></div>{position.status === "active" && <button type="button" disabled={busy === position.id} onClick={() => void perform(position.id, () => tradeRequest(`positions/${position.id}/stop`, "POST", {}), "Copying stopped. Your principal returned to the investment balance, where the account-wide withdrawal lock applies. ROI is finalized.")}>Stop</button>}</div> : <div className="dash-trade-join"><small className="dash-copy-balance-note">Full available investment balance: {moneyValue(balance)}</small><button type="button" disabled={Boolean(busy) || balance < trade.minimumInvestment || balance > trade.maximumInvestment} onClick={() => setPendingTrade(trade)}>{busy === trade.id ? "Joining..." : <><Zap size={15}/> Copy with full balance</>}</button>{balance > trade.maximumInvestment && <small className="dash-copy-balance-note blocked">Your full balance is above this trade's maximum entry.</small>}{balance < trade.minimumInvestment && <small className="dash-copy-balance-note blocked">Your balance is below the minimum entry.</small>}</div>}
        </article>;
      })}</div> : <article className="dash-panel dash-trade-empty"><span><Clock3 size={20}/></span><strong>No live trade right now</strong><p>Scheduled copy trades will appear here when they go live.</p></article>}
    </section>
    <section className="dash-trade-section"><div className="dash-trade-section-heading"><div><p>YOUR ACTIVITY</p><h2>My copied trades</h2></div><span>{dashboard.positions.length} joined</span></div>
      {dashboard.positions.length ? <div className="dash-position-list">{dashboard.positions.map((position) => { const tradeClosedAt = position.stoppedAt ?? position.principalReturnedAt ?? position.maturesAt; const positionLabel = position.status === "active" ? "Copying" : position.status === "closed_loss" ? "Closed at loss" : position.status === "stopped" ? "Stopped" : "Matured"; return <article className="dash-panel dash-position-card" key={position.id}><div className="dash-position-head"><span className="dash-trade-pair-icon"><Zap size={17}/></span><div><strong>{position.pair}</strong><small>{position.title}</small></div><span className={`dash-position-status ${position.status}`}>{positionLabel}</span></div><div className="dash-position-values"><div><small>{position.principalReturnedAt ? "Returned principal" : "Locked principal"}</small><strong>{moneyValue(position.principalReturnedAt ? position.principalReturnedAmount ?? position.principal : position.principal)}</strong></div><div><small>{position.status === "closed_loss" ? "Loss at closure" : "Profit earned"}</small><strong className={position.status === "closed_loss" ? "negative" : "positive"}>{position.status === "closed_loss" ? `−${moneyValue(position.lossAmount ?? 0)}` : moneyValue(position.interestAccrued)}</strong></div><div><small>{position.status === "active" ? "Trade ends" : "Trade closed"}</small><strong>{dateValue(position.status === "active" ? position.maturesAt : tradeClosedAt)}</strong></div></div>
          {position.status === "closed_loss" && <div className="dash-position-loss">Loss at closure: {moneyValue(position.lossAmount ?? 0)}. Remaining principal was returned to your investment balance.</div>}
          {position.status === "active" && <div className="dash-position-actions"><button type="button" disabled={Boolean(busy)} onClick={() => void perform(position.id, () => tradeRequest(`positions/${position.id}/stop`, "POST", {}), "Copying stopped. Your principal was returned to the investment balance and remains locked until it matures.")}>{busy === position.id ? "Stopping..." : "Stop copying"}</button></div>}
        </article>; })}</div> : <article className="dash-panel dash-trade-empty dash-position-empty"><strong>You haven't copied a trade yet</strong><p>Your trade positions and earned interest will show here after you join a live trade.</p></article>}
    </section>
    {pendingTrade && typeof document !== "undefined" && createPortal(<div className="dash-modal-layer dash-copy-confirm-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setPendingTrade(null); }}><section className="dash-modal-card dash-copy-confirm-card" role="dialog" aria-modal="true" aria-labelledby="copy-confirm-title"><header><span className="dash-modal-icon"><Zap size={20}/></span><button type="button" aria-label="Close confirmation" onClick={() => setPendingTrade(null)} disabled={Boolean(busy)}><X size={18}/></button></header><h2 id="copy-confirm-title">Copy {pendingTrade.pair}?</h2><p>Are you sure you want to join this trade? Your full available investment balance will be used.</p><div className="dash-copy-confirm-stats"><span>Investment amount<strong>{moneyValue(balance)}</strong></span><span>Projected return<strong>{moneyValue(projectedReturn(pendingTrade))}</strong></span><span>ROI and duration<strong>{pendingTrade.roiPercent}% · {formatLockTerm(pendingTrade.lockDays)}</strong></span></div><small>Projected return is an estimate based on the remaining session time and is not guaranteed. Your principal will remain committed until you stop copying or the trade ends.</small>{error && <p className="dash-notification-error" role="alert">{error}</p>}<footer><button type="button" className="dash-modal-secondary" onClick={() => setPendingTrade(null)} disabled={Boolean(busy)}>Cancel</button><button type="button" className="dash-modal-primary" onClick={() => void confirmJoin()} disabled={Boolean(busy)}>{busy === pendingTrade.id ? "Joining..." : "Confirm copy trade"}</button></footer></section></div>, document.body)}
  </>;
}

function ReferralsView({ balance }: { balance: number }) {
  const [overview, setOverview] = useState<ReferralOverview | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => { referralRequest<ReferralOverview>("me").then(setOverview).catch((cause) => setError(cause instanceof Error ? cause.message : "Could not load your referral details.")); }, []);
  const link = overview ? `${siteConfig.publicUrl.replace(/\/$/, "")}/sign-up?ref=${encodeURIComponent(overview.referralCode)}` : "";
  async function copyLink() {
    if (!link) return;
    try { await navigator.clipboard.writeText(link); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }
    catch { setError("Could not copy the invite link. Please copy it from the field."); }
  }
  async function shareLink() {
    if (!link) return;
    if (navigator.share) {
      try { await navigator.share({ title: "Join me on CryptoParlay", text: "Sign up with my referral link on CryptoParlay.", url: link }); }
      catch (cause) { if (cause instanceof Error && cause.name !== "AbortError") setError("Could not open the share menu."); }
    } else await copyLink();
  }
  const memberCount = overview ? overview.counts.tier1 + overview.counts.tier2 + overview.counts.tier3 : 0;
  return <><PageHeading title="Referrals" subtitle="Invite friends, grow your network, and track your referral rewards." />
    <section className="dash-referral-hero">
      <div className="dash-referral-hero-copy"><span className="dash-referral-hero-icon"><Users size={19} /></span><p className="dash-referral-hero-kicker">GROW YOUR NETWORK</p><h2>Good things grow<br />when shared.</h2><p>Invite people to CryptoParlay and follow your community across three referral tiers.</p>
        {overview && <div className="dash-referral-code"><span>Your invite code</span><strong>{overview.referralCode}</strong><span className="dash-referral-level"><Award size={14} /> {overview.membershipLevel} member</span></div>}
      </div>
      <div className="dash-referral-hero-art" aria-hidden="true"><span className="dash-referral-orbit orbit-one"/><span className="dash-referral-orbit orbit-two"/><span className="dash-referral-person person-one"><User size={24}/></span><span className="dash-referral-person person-two"><User size={21}/></span><span className="dash-referral-person person-three"><User size={18}/></span><span className="dash-referral-connecting"><Link2 size={20}/></span></div>
    </section>
    <section className="dash-referral-metrics" aria-label="Referral summary">
      <article className="dash-referral-metric"><span className="metric-icon mint"><Wallet size={18}/></span><div><small>Available rewards</small><strong>{money(balance)}</strong><span>Referral balance</span></div></article>
      <article className="dash-referral-metric"><span className="metric-icon gold"><Coins size={18}/></span><div><small>Total earned</small><strong>{money(overview?.referralBalanceEarned ?? 0)}</strong><span>Commission credited</span></div></article>
      <article className="dash-referral-metric"><span className="metric-icon blue"><UserPlus size={18}/></span><div><small>Network members</small><strong>{overview ? memberCount : "?"}</strong><span>Across all three tiers</span></div></article>
    </section>
    <section className="dash-referral-lower-grid">
      <article className="dash-panel dash-referral-invite-panel"><div className="dash-panel-heading"><div><h2>Your invite link</h2><p>Friends who sign up with this link join your network.</p></div><span className="dash-referral-link-mark"><Link2 size={17}/></span></div>
        {overview ? <><div className="dash-referral-link-box"><input aria-label="Referral link" readOnly value={link} /><button className="dash-outline-button" type="button" onClick={() => void copyLink()}>{copied ? <Check size={15}/> : <Copy size={15}/>}<span>{copied ? "Copied" : "Copy link"}</span></button></div><button type="button" className="dash-referral-share" onClick={() => void shareLink()}><Share2 size={15}/> Share invite link</button><p className="dash-referral-footnote">Your referral assignment is permanent after signup. Signup-only bonuses are not awarded.</p></> : <p className="dash-deposit-helper">{error || "Loading your invite link?"}</p>}
      </article>
      <article className="dash-panel dash-referral-network-panel"><div className="dash-panel-heading"><div><h2>Network overview</h2><p>Your community across three referral tiers.</p></div><span className="dash-soft-count">{overview ? `${memberCount} members` : "Loading"}</span></div>
        <div className="dash-referral-tiers">{([1, 2, 3] as const).map((tier) => { const count = overview?.counts[`tier${tier}`] ?? 0; return <div className="dash-referral-tier" key={tier}><span className={`dash-referral-tier-mark tier-${tier}`}>{tier}</span><span><strong>Tier {tier}</strong><small>{tier === 1 ? "Direct invites" : tier === 2 ? "Second level" : "Third level"}</small></span><b>{count}</b></div>; })}</div>
      </article>
    </section>
    <article className="dash-panel dash-full-panel dash-referral-downline"><div className="dash-panel-heading"><div><h2>Your downline</h2><p>Review member activity and commissions. Their wallet balances remain private.</p></div><span className="dash-soft-count">{overview ? `${overview.downliners.length} shown` : "?"}</span></div>
      {error && <p className="dash-notification-error" role="alert">{error}</p>}
      {overview?.downliners.length ? <div className="dash-referral-members">{overview.downliners.map((member) => <div className="dash-referral-member" key={member.id}><span className="dash-referral-member-avatar">{member.fullName.trim().charAt(0).toUpperCase()}</span><span className="dash-referral-member-name"><strong>{member.fullName}</strong><small>{member.joinedAt ? `Joined ${new Date(member.joinedAt).toLocaleDateString()}` : "CryptoParlay member"}</small></span><span className={`dash-referral-member-tier tier-${member.tier}`}>Tier {member.tier}</span><span className="dash-referral-member-earned"><strong>{money(member.earned)}</strong><small>Commission earned</small></span></div>)}</div> : <div className="dash-referral-empty"><span><Users size={21}/></span><strong>{overview ? "Your network starts here" : "Loading your network?"}</strong><p>{overview ? "Share your invite link to welcome your first member." : "Your referral members will appear here."}</p></div>}
    </article>
  </>;
}

function LevelsView() {
  const levels = [
    { name: "Blue", icon: ShieldCheck, tone: "blue" },
    { name: "Elite", icon: Medal, tone: "elite" },
    { name: "Silver", icon: Award, tone: "silver" },
    { name: "Gold", icon: Crown, tone: "gold" },
    { name: "Platinum", icon: Gem, tone: "platinum" },
  ];
  const [overview, setOverview] = useState<ReferralOverview | null>(null);
  const [selected, setSelected] = useState("Elite");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    referralRequest<ReferralOverview>("me")
      .then((result) => { if (active) { setOverview(result); setError(""); const currentIndex = levels.reduce((highest, level, index) => { if (!index) return highest; const requirement = result.membershipLevels.find((item) => item.level === level.name); const referralMet = Boolean(requirement && requirement.requiredDirectReferrals > 0 && result.counts.tier1 >= requirement.requiredDirectReferrals); const capitalMet = Boolean(requirement && requirement.requiredTradingBalance > 0 && result.lockedTradingBalance >= requirement.requiredTradingBalance); return referralMet || capitalMet ? index : highest; }, 0); setSelected(levels[Math.min(currentIndex + 1, levels.length - 1)].name); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Membership details are temporarily unavailable."); });
    return () => { active = false; };
  }, []);

  const memberCount = overview ? overview.counts.tier1 + overview.counts.tier2 + overview.counts.tier3 : null;
  const directCount = overview?.counts.tier1 ?? 0;
  const tradingBalance = overview?.lockedTradingBalance ?? 0;
  const currentIndex = overview ? levels.reduce((highest, level, index) => {
    if (index === 0) return highest;
    const requirement = overview.membershipLevels.find((item) => item.level === level.name);
    const meetsReferral = Boolean(requirement && requirement.requiredDirectReferrals > 0 && directCount >= requirement.requiredDirectReferrals);
    const meetsCapital = Boolean(requirement && requirement.requiredTradingBalance > 0 && tradingBalance >= requirement.requiredTradingBalance);
    return meetsReferral || meetsCapital ? index : highest;
  }, 0) : 0;
  const current = levels[currentIndex];
  const selectedLevel = levels.find((level) => level.name === selected) ?? levels[Math.min(currentIndex + 1, levels.length - 1)];
  const selectedIndex = levels.findIndex((level) => level.name === selectedLevel.name);
  const isAchieved = selectedIndex <= currentIndex;
  const CurrentIcon = current.icon;
  const SelectedIcon = selectedLevel.icon;
  const tierSettings = overview?.membershipLevels.find((item) => item.level === selectedLevel.name);
  const tierRates = overview?.membershipRates.find((item) => item.level === selectedLevel.name);
  const directMet = Boolean(tierSettings && tierSettings.requiredDirectReferrals > 0 && directCount >= tierSettings.requiredDirectReferrals);
  const balanceMet = Boolean(tierSettings && tierSettings.requiredTradingBalance > 0 && tradingBalance >= tierSettings.requiredTradingBalance);
  const hasQualification = Boolean(tierSettings && (tierSettings.requiredDirectReferrals > 0 || tierSettings.requiredTradingBalance > 0));
  const reviewTarget = tierSettings?.withdrawalReviewHours ?? 0;
  const feeDiscount = tierSettings?.withdrawalFeeDiscountPercent ?? 0;

  return <>
    <PageHeading title="Membership level" subtitle="See your progress, upgrade requirements, and benefits for every level." />
    <article className={`dash-level-card dash-membership-current ${current.tone}`}>
      <div className="dash-level-emblem"><CurrentIcon size={29} /></div>
      <div><span className="dash-overline">YOUR MEMBERSHIP</span><h2>{overview ? current.name : "Loading level…"}</h2><p>{overview ? `${directCount} direct referrals · ${money(tradingBalance)} locked trading balance` : "Loading your membership progress…"}</p></div>
      <span className="dash-level-chip">Current level</span>
    </article>

    <article className="dash-panel dash-full-panel dash-membership-panel">
      <div className="dash-panel-heading"><div><h2>Membership step guide</h2><p>Each higher level unlocks when either its direct referral target or investment balance target is met.</p></div><span className="dash-membership-network"><Users size={15}/>{memberCount === null ? "Network loading" : `${memberCount} in your network`}</span></div>
      <div className="dash-membership-levels" role="group" aria-label="Choose a membership level">
        {levels.map(({ name, icon: Icon, tone }, index) => {
          const reached = index <= currentIndex;
          return <button type="button" className={`dash-membership-option ${tone}${name === selectedLevel.name ? " selected" : ""}${reached ? " reached" : ""}`} key={name} onClick={() => setSelected(name)} aria-pressed={name === selectedLevel.name}>
            <span className="dash-membership-option-icon"><Icon size={20} strokeWidth={2}/></span><b>{name}</b><small>{index === currentIndex ? "Your level" : reached ? "Achieved" : "Explore level"}</small>
          </button>;
        })}
      </div>
      <section className={`dash-level-guidance ${selectedLevel.tone}`} aria-live="polite">
        <div className="dash-level-guidance-head"><span className="dash-level-guidance-icon"><SelectedIcon size={24}/></span><div><span className="dash-overline">{isAchieved ? (selectedIndex === currentIndex ? "CURRENT MEMBERSHIP" : "LEVEL ALREADY ACHIEVED") : "LEVEL DETAILS"}</span><h3>{selectedLevel.name}</h3></div><span className="dash-level-guidance-benefit">{tierSettings ? `${tierRates?.tier1 ?? 0}% / ${tierRates?.tier2 ?? 0}% / ${tierRates?.tier3 ?? 0}% referral commission` : "Loading tier benefits…"}</span></div>
        {isAchieved && <p className="dash-membership-achieved"><Check size={17}/>{selectedIndex === currentIndex ? "This level is active on your account." : `You have already reached ${selectedLevel.name}. Select a higher level to explore the next step.`}</p>}
        {!isAchieved && <>
          <p className="dash-level-qualification">Meet either requirement below to unlock {selectedLevel.name}.</p>
          {!hasQualification ? <p className="dash-membership-unconfigured">The upgrade requirements for this level have not been configured yet. Check back after the programme settings are published.</p> : <div className="dash-upgrade-routes">
            {tierSettings?.requiredDirectReferrals ? <div className={`dash-upgrade-route ${directMet ? "met" : ""}`}><span className="dash-upgrade-route-number">01</span><div><h4>Direct referrals</h4><p>{directCount} of {tierSettings.requiredDirectReferrals} direct referrals. Invite people with your referral link; only direct sign-ups count for this requirement.</p><a href="/dashboard?view=referrals">View your referrals <ArrowRight size={15}/></a></div></div> : null}
            {tierSettings?.requiredTradingBalance ? <div className={`dash-upgrade-route ${balanceMet ? "met" : ""}`}><span className="dash-upgrade-route-number">02</span><div><h4>Locked trading balance</h4><p>{money(tradingBalance)} of {money(tierSettings.requiredTradingBalance)} in qualifying locked trading capital.</p><a href="/dashboard?view=wallet">View your wallet <ArrowRight size={15}/></a></div></div> : null}
          </div>}
          {hasQualification && (directMet || balanceMet) && <p className="dash-membership-achieved"><Check size={17}/>You meet at least one configured requirement for this level.</p>}
        </>}
        <div className="dash-membership-benefits"><div><strong>Withdrawal review</strong><span>{reviewTarget > 0 ? `Target: within ${reviewTarget} hour${reviewTarget === 1 ? "" : "s"}` : "Standard review queue"}</span></div><div><strong>Referral commission</strong><span>{tierRates ? `${tierRates.tier1}% direct · ${tierRates.tier2}% second tier · ${tierRates.tier3}% third tier` : "Rates loading"}</span></div><div><strong>Withdrawal fee</strong><span>{feeDiscount > 0 ? `${feeDiscount} percentage-point reduction from the base rate` : "Standard platform charge"}</span></div></div>
      </section>
      <div className="dash-disclosure dash-membership-disclosure"><CircleHelp size={17}/><span>Membership upgrades are automatic when either configured requirement is met. Withdrawal review hours are service targets; actual processing depends on review. Your fee reduction is subtracted in percentage points from the base percentage charge; any fixed platform fee remains.</span></div>
      {error && <p className="dash-deposit-helper" role="status">Your membership level could not be loaded, so Blue is shown as the default. {error}</p>}
    </article>
  </>;
}

function TransactionsView({ finance }: { finance: FinanceSummary }) {
  return <><PageHeading title="Transactions" subtitle="Review your deposit and withdrawal requests." /><article className="dash-panel dash-full-panel"><div className="dash-panel-heading"><div><h2>All activity</h2><p>Latest finance requests</p></div></div><ActivityList transactions={finance.transactions} /></article></>;
}

function ProfileAvatar({ url, initials }: { url: string; initials: string }) {
  return <><span className="dash-avatar-fallback">{initials}</span>{url && <img src={url} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />}</>;
}

function SettingsView({ email, name, profilePictureUrl, onProfilePictureUpdated, onSignOut }: { email: string; name: string; profilePictureUrl: string; onProfilePictureUpdated: (url: string) => void; onSignOut: () => void }) {
  const [pictureDraft, setPictureDraft] = useState(profilePictureUrl);
  const [pictureBusy, setPictureBusy] = useState(false);
  const [pictureError, setPictureError] = useState("");
  const [security, setSecurity] = useState<WithdrawalSecurityStatus | null>(null);
  const [pin, setPin] = useState("");
  const [securityError, setSecurityError] = useState("");
  const [securityBusy, setSecurityBusy] = useState(false);
  const [editingSecurityMethod, setEditingSecurityMethod] = useState<"pin" | "biometric" | null>(null);
  async function saveProfilePicture(event: React.FormEvent) { event.preventDefault(); setPictureBusy(true); setPictureError(""); try { const url = new URL(pictureDraft); if (url.protocol !== "https:") throw new Error("Use a secure HTTPS image link."); const result = await authRequest<{ user: AuthUser }>("profile-picture", { profilePictureUrl: url.toString() }); const saved = result.user.profilePictureUrl ?? url.toString(); setPictureDraft(saved); onProfilePictureUpdated(saved); } catch (cause) { setPictureError(cause instanceof Error ? cause.message : "Could not save the profile picture."); } finally { setPictureBusy(false); } }
  useEffect(() => { withdrawalSecurityApi.status().then((status) => { setSecurity(status); saveQuickLoginSettings(email, status); }).catch((cause) => setSecurityError(cause instanceof Error ? cause.message : "Security status is unavailable.")); }, []);
  async function saveSecurityPin(event: React.FormEvent) { event.preventDefault(); setSecurityBusy(true); setSecurityError(""); try { const status = await withdrawalSecurityApi.setPin(pin); setSecurity(status); saveQuickLoginSettings(email, status); setPin(""); setEditingSecurityMethod(null); } catch (cause) { setSecurityError(cause instanceof Error ? cause.message : "Could not save the PIN."); } finally { setSecurityBusy(false); } }
  async function addDeviceVerification() { setSecurityBusy(true); setSecurityError(""); try { const status = await withdrawalSecurityApi.registerPasskey(); setSecurity(status); saveQuickLoginSettings(email, status); setEditingSecurityMethod(null); } catch (cause) { setSecurityError(cause instanceof Error ? cause.message : "Device verification could not be enabled."); } finally { setSecurityBusy(false); } }
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || email.slice(0, 1).toUpperCase();
  return <><PageHeading title="Settings" subtitle="Manage your account preferences." /><article className="dash-panel dash-settings-card"><div className="dash-profile-large"><ProfileAvatar url={profilePictureUrl} initials={initials}/></div><div><span className="dash-overline">SIGNED IN AS</span><h2>{name || email}</h2><p>{email}</p></div></article><article className="dash-panel dash-full-panel dash-profile-picture-panel"><form onSubmit={(event) => void saveProfilePicture(event)}><label className="dash-deposit-label" htmlFor="profile-picture-url">Profile picture link</label><div className="dash-profile-picture-row"><input id="profile-picture-url" type="url" inputMode="url" autoComplete="url" value={pictureDraft} onChange={(event) => setPictureDraft(event.target.value)} placeholder="https://example.com/your-photo.jpg"/><button className="dash-modal-primary" type="submit" disabled={pictureBusy || !pictureDraft.trim()}>{pictureBusy ? "Saving…" : "Save picture"}</button></div><small>Paste a direct HTTPS link to your image.</small>{pictureError && <p className="dash-withdraw-inline-error" role="alert">{pictureError}</p>}</form></article><article className="dash-panel dash-full-panel dash-security-note"><ShieldCheck size={20} /><div><b>Account security</b><p>Your account uses a protected server session.</p></div></article>
    <article className="dash-panel dash-full-panel dash-withdraw-security-settings"><div className="dash-panel-heading"><div><h2>App &amp; withdrawal security</h2><p>Your app unlock PIN and biometrics also authorize withdrawals.</p></div></div><div className="dash-security-methods"><span><KeyRound size={16}/>App PIN <b>{security?.pinEnabled ? "Enabled" : "Not set"}</b></span><span><Fingerprint size={16}/>Biometrics <b>{security?.biometricEnabled ? `${security.biometricCount} device${security.biometricCount === 1 ? "" : "s"}` : "Not set"}</b></span></div><div className="dash-security-choice-buttons"><button type="button" className={editingSecurityMethod === "pin" ? "selected" : ""} onClick={() => { setSecurityError(""); setEditingSecurityMethod(editingSecurityMethod === "pin" ? null : "pin"); }}><KeyRound size={17}/>{security?.pinEnabled ? "Change app PIN" : "Set app PIN"}</button><button type="button" className={editingSecurityMethod === "biometric" ? "selected" : ""} onClick={() => { setEditingSecurityMethod("biometric"); void addDeviceVerification(); }} disabled={securityBusy}><Fingerprint size={17}/>{security?.biometricEnabled ? "Add biometric device" : "Enable biometrics"}</button></div>{editingSecurityMethod === "pin" && <form className="dash-security-pin-form" onSubmit={(event) => void saveSecurityPin(event)}><label className="dash-deposit-label" htmlFor="settings-withdrawal-pin">{security?.pinEnabled ? "Enter a new four-digit app PIN" : "Create a four-digit app PIN"}</label><div className="dash-security-pin-row"><input id="settings-withdrawal-pin" className="dash-security-pin-input" type="password" inputMode="numeric" autoComplete="new-password" pattern="[0-9]{4}" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="4 digits" required autoFocus/><button className="dash-modal-primary" type="submit" disabled={securityBusy || pin.length !== 4}>{securityBusy ? "Saving..." : security?.pinEnabled ? "Update app PIN" : "Save app PIN"}</button></div></form>}{securityError && <p className="dash-withdraw-inline-error" role="alert">{securityError}</p>}<small className="dash-security-privacy">The same app PIN and registered biometrics unlock your app and authorize withdrawals. Device biometrics stay on your device; CryptoParlay stores only the passkey public key.</small></article>
    <article className="dash-panel dash-full-panel"><div className="dash-panel-heading"><div><h2>Account access</h2><p>End your CryptoParlay session on this device.</p></div></div><button type="button" className="dash-signout" onClick={onSignOut}><LogOut size={18} />Sign out</button></article><a className="dash-outline-button dash-mobile-help-link" href="/dashboard?view=help">Help &amp; support <ArrowRight size={15} /></a></>;
}

function HelpView() {
  const topics = [["Account access", "Sign-in, verification, and account recovery."], ["Wallet and transactions", "Deposits, withdrawals, and transaction updates."], ["Copy trading", "Joining, managing, and stopping a copied trade."], ["Referrals and membership", "Referral earnings, network activity, and levels."]];
  return <><PageHeading title="Help & support" subtitle="Find an answer or chat privately with the CryptoParlay support team." /><section className="dash-support-hero"><div className="dash-support-hero-icon"><Headphones size={24}/></div><div><span className="dash-overline">WE’RE HERE TO HELP</span><h2>Talk to the CryptoParlay team</h2><p>Send a message and continue the conversation in this secure chat. Turn on push alerts to hear back while the app is closed.</p></div><SupportChat mode="account" label="Start a chat" /></section><div className="dash-support-section-heading"><div><span className="dash-overline">QUICK HELP</span><h2>What can we help with?</h2></div><p>Choose a topic, then message us if you need more help.</p></div><div className="dash-help-grid dash-support-topics">{topics.map(([title, copy], index) => <article className="dash-panel" key={title}><span className="dash-help-icon"><CircleHelp size={18} /></span><small>0{index + 1}</small><h2>{title}</h2><p>{copy}</p></article>)}</div><div className="dash-support-footnote"><ShieldCheck size={16}/><span>Your support conversation is visible to you and authorized CryptoParlay administrators only.</span></div></>;
}

export function Dashboard({ initialView = "overview" }: { initialView?: string }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [profilePictureUrl, setProfilePictureUrl] = useState("");
  const [finance, setFinance] = useState<FinanceSummary>(emptyFinance);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [active, setActive] = useState(() => normalizeView(initialView));
  const [joinTradeRequest, setJoinTradeRequest] = useState<CopyTradeSignal | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [withdrawalSecurity, setWithdrawalSecurity] = useState<WithdrawalSecurityStatus | null>(null);
  const [dashTheme, setDashTheme] = useState<"light" | "dark">("light");
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("cryptoparley-dashboard-theme");
    if (saved === "light" || saved === "dark") setDashTheme(saved);
    setThemeReady(true);
  }, []);
  useEffect(() => { if (themeReady) window.localStorage.setItem("cryptoparley-dashboard-theme", dashTheme); }, [dashTheme, themeReady]);
  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.dataset.dashboardTheme = dashTheme;
    return () => { delete document.documentElement.dataset.dashboardTheme; };
  }, [dashTheme, themeReady]);

  function navigateWithinDashboard(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname !== "/dashboard") return;
    event.preventDefault();
    const view = normalizeView(destination.searchParams.get("view"));
    const nextUrl = `${destination.pathname}${destination.search}${destination.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
      window.history.pushState(null, "", nextUrl);
    }
    setActive(view);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const clearJoinTradeRequest = useCallback(() => setJoinTradeRequest(null), []);
  const openLiveTrade = useCallback((trade: CopyTradeSignal) => {
    setJoinTradeRequest(trade);
    setActive("trading");
    window.history.pushState(null, "", "/dashboard?view=trading");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    let active = true;
    if (window.localStorage.getItem("cryptoparley-app-locked") === "true") {
      router.replace(window.localStorage.getItem("cryptoparley-quick-login-email") ? "/unlock" : "/sign-in");
      return () => { active = false; };
    }
    clearAppClosedAt();
    authRequest<{ user: AuthUser }>("me").then(({ user }) => {
      if (!active) return;
      setUserId(user.id);
      setEmail(user.email);
      setUserName(user.fullName);
      setProfilePictureUrl(user.profilePictureUrl ?? "");
      setReady(true);
      withdrawalSecurityApi.status().then((status) => { setWithdrawalSecurity(status); saveQuickLoginSettings(user.email, status); }).catch(() => setWithdrawalSecurity({ pinEnabled: false, biometricEnabled: false, biometricCount: 0, configured: false }));
      financeRequest<FinanceSummary>("me").then(setFinance).catch(() => undefined);
    }).catch(() => { if (active) router.replace("/sign-in"); });
    return () => { active = false; };
  }, [router]);
  useEffect(() => {
    if (!ready) return;
    const lockAfterIdle = 3 * 60_000;
    let idleTimer = 0;
    let hiddenAt = 0;
    let locking = false;
    const lock = () => {
      if (locking) return;
      locking = true;
      window.localStorage.setItem("cryptoparley-app-locked", "true");
      void authRequest("signout", {}).catch(() => undefined).finally(() => router.replace(window.localStorage.getItem("cryptoparley-quick-login-email") ? "/unlock" : "/sign-in"));
    };
    const resetIdle = () => {
      window.localStorage.setItem("cryptoparley-app-last-active", String(Date.now()));
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(lock, lockAfterIdle);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        markAppClosed();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt >= lockAfterIdle) lock();
      else resetIdle();
      hiddenAt = 0;
      clearAppClosedAt();
    };
    const onPageHide = () => markAppClosed();
    const activityEvents: Array<keyof WindowEventMap> = ["pointerdown", "keydown", "touchstart", "scroll"];
    activityEvents.forEach((event) => window.addEventListener(event, resetIdle, { passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    resetIdle();
    return () => {
      window.clearTimeout(idleTimer);
      activityEvents.forEach((event) => window.removeEventListener(event, resetIdle));
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [ready, router]);
  useEffect(() => { if (ready) financeRequest<FinanceSummary>("me").then(setFinance).catch(() => undefined); }, [active, ready]);
  useEffect(() => {
    const syncView = () => setActive(normalizeView(new URLSearchParams(window.location.search).get("view")));
    window.addEventListener("popstate", syncView);
    return () => window.removeEventListener("popstate", syncView);
  }, []);
  async function signOut() {
    window.localStorage.removeItem("cryptoparley-app-locked");
    window.localStorage.removeItem("cryptoparley-quick-login-email");
    window.localStorage.removeItem("cryptoparley-quick-login-methods");
    clearAppClosedAt();
    setSigningOut(true);
    try { await authRequest("signout", {}); } finally { router.replace("/sign-in"); }
  }
  if (!ready) return <AppPreloader label="Loading your account..." />;
  const refreshFinance = () => { void financeRequest<FinanceSummary>("me").then(setFinance).catch(() => undefined); };
  const activeContent = active === "wallet" ? <WalletView finance={finance} /> : active === "markets" ? <MarketsView balance={finance.balances.availableTrading} onBalanceUpdated={refreshFinance} /> : active === "deposit" ? <DepositView userId={userId} /> : active === "withdraw" ? <WithdrawalView /> : active === "notifications" ? <NotificationsPage /> : active === "trading" ? <TradingView balance={finance.balances.availableTrading} onBalanceUpdated={refreshFinance} initialTradeToJoin={joinTradeRequest} onJoinRequestHandled={clearJoinTradeRequest} /> : active === "referrals" ? <ReferralsView balance={finance.balances.referral} /> : active === "levels" ? <LevelsView /> : active === "transactions" ? <TransactionsView finance={finance} /> : active === "settings" ? <SettingsView email={email} name={userName} profilePictureUrl={profilePictureUrl} onProfilePictureUpdated={setProfilePictureUrl} onSignOut={signOut} /> : active === "help" ? <HelpView /> : <Overview email={email} name={userName} profilePictureUrl={profilePictureUrl} finance={finance} onBalanceUpdated={refreshFinance} onMore={() => setMobileOpen(true)} onJoinLiveTrade={openLiveTrade} />;
  const initials = userName ? userName.slice(0, 1).toUpperCase() : email ? email.slice(0, 1).toUpperCase() : "U";
  return <NotificationProvider><div className="dash-app" data-theme={dashTheme} onClick={navigateWithinDashboard}>
    {withdrawalSecurity && !withdrawalSecurity.configured && <WithdrawalSecurityPrompt onComplete={(status) => { setWithdrawalSecurity(status); saveQuickLoginSettings(email, status); }} />}
    {signingOut && <AppPreloader label="Signing out..." />}
    <aside className="dash-sidebar"><p className="dash-sidebar-greeting">Welcome back,<br /><strong>{userName || email.split("@")[0] || "there"}</strong> <span aria-hidden="true">😊</span></p><NavLinks active={active} /><div className="dash-sidebar-bottom"><div className="dash-help-card"><span><ShieldCheck size={17} /></span><b>Your account, protected</b><small>Security features are coming soon.</small></div><button type="button" className="dash-signout" onClick={signOut}><LogOut size={18} />Sign out</button></div></aside>
    {mobileOpen && <div className="dash-mobile-backdrop" onClick={() => setMobileOpen(false)} />}
    <aside className={`dash-mobile-sidebar ${mobileOpen ? "open" : ""}`} aria-hidden={!mobileOpen}><div className="dash-mobile-sidebar-head"><p className="dash-sidebar-greeting">Welcome back,<br /><strong>{userName || email.split("@")[0] || "there"}</strong> <span aria-hidden="true">😊</span></p><div className="dash-mobile-head-actions"><button type="button" className="dash-theme-toggle" aria-label={`Switch to ${dashTheme === "dark" ? "light" : "dark"} mode`} onClick={() => setDashTheme((theme) => theme === "dark" ? "light" : "dark")}>{dashTheme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button><button type="button" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button></div></div><NavLinks active={active} onNavigate={() => setMobileOpen(false)} /></aside>
    <div className="dash-main"><header className="dash-topbar"><button type="button" className="dash-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={21} /></button><div className="dash-crumb">Workspace <span>/</span> {formatView(active)}</div><div className="dash-topbar-actions"><button type="button" className="dash-theme-toggle" aria-label={`Switch to ${dashTheme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${dashTheme === "dark" ? "light" : "dark"} mode`} onClick={() => setDashTheme((theme) => theme === "dark" ? "light" : "dark")}>{dashTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button><NotificationBell className="dash-icon-button" label="Notifications" size={18} /><span className="dash-user-separator" /><a className="dash-user-button" href="/dashboard?view=settings"><span className="dash-user-avatar"><ProfileAvatar url={profilePictureUrl} initials={initials}/></span><span className="dash-user-name">{userName || email}</span><ChevronDown size={15} /></a></div></header>
      <main className="dash-page"><div className="dash-hello"><div><p>Good to see you</p><h2>Welcome back<span>.</span></h2></div></div><div key={active} className={loadingStyles.sectionEnter}>{activeContent}</div></main>
      <nav className="dash-bottom-nav" aria-label="Quick navigation">{[{ id: "overview", label: "Home", icon: Home }, { id: "markets", label: "Markets", icon: ChartNoAxesColumnIncreasing }, { id: "trading", label: "Trade", icon: Repeat2 }, { id: "transactions", label: "Futures", icon: ScrollText }, { id: "wallet", label: "Wallet", icon: WalletCards }].map(({ id, label, icon: Icon }) => <a href={id === "overview" ? "/dashboard" : `/dashboard?view=${id}`} key={id} className={active === id ? "active" : ""} aria-current={active === id ? "page" : undefined}><Icon size={22} strokeWidth={1.9} /><span>{label}</span></a>)}</nav>
    </div>
  </div></NotificationProvider>;
}
