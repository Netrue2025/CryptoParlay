const REFERRAL_STORAGE_KEY = "cryptoparley-pending-referral";
const REFERRAL_COOKIE_KEY = "cryptoparley_referral_code";
// Version the onboarding marker so users who opened an earlier app build still see this setup flow once.
const APP_SETUP_COMPLETE_KEY = "cryptoparley-app-setup-complete-v3";
const APP_CLOSED_AT_KEY = "cryptoparley-app-closed-at";

export function hasCompletedAppSetup() {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(APP_SETUP_COMPLETE_KEY) === "true" || document.cookie.split(";").some((item) => item.trim() === "cryptoparley_app_setup=complete"); } catch { return document.cookie.split(";").some((item) => item.trim() === "cryptoparley_app_setup=complete"); }
}

export function markAppSetupComplete() {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(APP_SETUP_COMPLETE_KEY, "true"); } catch { /* Cookie still marks onboarding complete. */ }
  document.cookie = `cryptoparley_app_setup=complete; Max-Age=31536000; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

export function markAppClosed() {
  if (typeof window === "undefined") return;
  const timestamp = String(Date.now());
  try { window.localStorage.setItem(APP_CLOSED_AT_KEY, timestamp); } catch { /* Use the cookie as a fallback. */ }
  document.cookie = `cryptoparley_app_closed=${timestamp}; Max-Age=86400; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

export function getAppClosedAt() {
  if (typeof window === "undefined") return 0;
  try {
    const saved = Number(window.localStorage.getItem(APP_CLOSED_AT_KEY) || 0);
    if (saved) return saved;
  } catch { /* Use the cookie fallback. */ }
  const prefix = "cryptoparley_app_closed=";
  const value = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix))?.slice(prefix.length);
  return Number(value || 0);
}

export function clearAppClosedAt() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(APP_CLOSED_AT_KEY); } catch { /* Cookie is also cleared. */ }
  document.cookie = `cryptoparley_app_closed=; Max-Age=0; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

export function savePendingReferral(code: string) {
  const normalized = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 32);
  if (!normalized || typeof window === "undefined") return "";
  try { window.localStorage.setItem(REFERRAL_STORAGE_KEY, normalized); } catch { /* Cookie fallback for restricted storage modes. */ }
  document.cookie = `${REFERRAL_COOKIE_KEY}=${encodeURIComponent(normalized)}; Max-Age=2592000; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
  return normalized;
}

export function getPendingReferral() {
  if (typeof window === "undefined") return "";
  try {
    const saved = window.localStorage.getItem(REFERRAL_STORAGE_KEY);
    if (saved) return saved;
  } catch { /* Continue with cookie fallback. */ }
  const prefix = `${REFERRAL_COOKIE_KEY}=`;
  const value = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix))?.slice(prefix.length);
  try { return value ? decodeURIComponent(value).toUpperCase() : ""; } catch { return ""; }
}

export function clearPendingReferral() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(REFERRAL_STORAGE_KEY); } catch { /* Cookie still gets cleared. */ }
  document.cookie = `${REFERRAL_COOKIE_KEY}=; Max-Age=0; Path=/; SameSite=Lax${window.location.protocol === "https:" ? "; Secure" : ""}`;
}

export function isStandalonePwa() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in window.navigator && Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone));
}
