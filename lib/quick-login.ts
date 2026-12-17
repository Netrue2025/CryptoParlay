import type { WithdrawalSecurityStatus } from './withdrawal-security-api';

const EMAIL_KEY = 'cryptoparley-quick-login-email';
const METHODS_KEY = 'cryptoparley-quick-login-methods';

export function saveQuickLoginSettings(email: string, status: WithdrawalSecurityStatus) {
  if (typeof window === 'undefined') return;
  if (!status.configured) {
    window.localStorage.removeItem(EMAIL_KEY);
    window.localStorage.removeItem(METHODS_KEY);
    return;
  }
  window.localStorage.setItem(EMAIL_KEY, email);
  window.localStorage.setItem(METHODS_KEY, JSON.stringify({ pin: status.pinEnabled, biometric: status.biometricEnabled }));
}

export function getQuickLoginSettings() {
  if (typeof window === 'undefined') return { pin: false, biometric: false };
  try {
    const stored = window.localStorage.getItem(METHODS_KEY);
    if (stored) {
      const methods = JSON.parse(stored) as { pin?: boolean; biometric?: boolean };
      return { pin: Boolean(methods.pin), biometric: Boolean(methods.biometric) };
    }
  } catch { /* Backwards compatibility for earlier app versions. */ }
  return { pin: true, biometric: true };
}
