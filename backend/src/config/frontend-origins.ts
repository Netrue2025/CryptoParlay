const productionFrontendOrigins = [
  'https://cryptoparlay.app',
  'https://cryptoparlay-production.up.railway.app',
];

export function getAllowedFrontendOrigins(configured = '') {
  const configuredOrigins = configured.split(',').map((value) => value.trim()).filter(Boolean).map((value) => {
    try { return new URL(value).origin; } catch { return value.replace(/\/$/, ''); }
  });
  return [...new Set([...configuredOrigins, ...productionFrontendOrigins])];
}
