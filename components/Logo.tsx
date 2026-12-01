export function Logo({ compact = false }: { compact?: boolean }) {
  return <a href="/" className="focus-ring site-brand" aria-label="CryptoParlay home">
    <span className="site-brand-icon" aria-hidden="true"><img src="/cryptoparley-logo.png" alt="" /></span>
    {!compact && <span>CryptoParlay</span>}
  </a>;
}
