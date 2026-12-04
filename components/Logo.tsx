export function Logo({ compact = false }: { compact?: boolean }) {
  return <a href="/" className="focus-ring site-brand" aria-label="CryptoParlay home">
    <span className="site-brand-icon" aria-hidden="true"><img src="/cryptoparley-logo.png" alt="" /></span>
    {!compact && <span className="site-brand-name"><span>Crypto</span><strong>Parlay</strong></span>}
  </a>;
}
