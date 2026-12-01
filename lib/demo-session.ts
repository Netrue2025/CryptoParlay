const DEMO_SESSION_KEY = "cryptoparley-demo-session";

export const DEMO_EMAIL = "demo@cryptoparley.com";
export const DEMO_PASSWORD = "Demo123!";

export function isDemoCredential(email: string, password: string) {
  return email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD;
}

export function startDemoSession() {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, "active");
    return true;
  } catch {
    return false;
  }
}

export function hasDemoSession() {
  if (typeof window === "undefined") return false;
  try { return window.localStorage.getItem(DEMO_SESSION_KEY) === "active"; } catch { return false; }
}

export function endDemoSession() {
  if (typeof window === "undefined") return;
  try { window.localStorage.removeItem(DEMO_SESSION_KEY); } catch { /* Demo mode remains local to this browser. */ }
}
