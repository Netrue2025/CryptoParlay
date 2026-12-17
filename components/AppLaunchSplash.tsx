import styles from "./AppLaunchSplash.module.css";

export function AppLaunchSplash() {
  return <main className={styles.screen} role="status" aria-label="Opening CryptoParlay">
    <div className={styles.scene} aria-hidden="true">
      <div className={`${styles.coin} ${styles.bitcoin}`}><img src="/coin-logos/bitcoin.png" alt="" /></div>
      <div className={`${styles.coin} ${styles.ethereum}`}><img src="/coin-logos/ethereum.png" alt="" /></div>
      <div className={`${styles.coin} ${styles.tron}`}><img src="/coin-logos/tron.png" alt="" /></div>
      <div className={styles.sparkleOne} /><div className={styles.sparkleTwo} />
      <svg className={styles.wallet} viewBox="0 0 240 148" fill="none">
        <defs><linearGradient id="walletBack" x1="35" y1="24" x2="198" y2="142" gradientUnits="userSpaceOnUse"><stop stopColor="#A9794F"/><stop offset=".48" stopColor="#754726"/><stop offset="1" stopColor="#422719"/></linearGradient><linearGradient id="walletFront" x1="28" y1="49" x2="211" y2="145" gradientUnits="userSpaceOnUse"><stop stopColor="#C59668"/><stop offset=".45" stopColor="#895834"/><stop offset="1" stopColor="#5B3824"/></linearGradient><linearGradient id="walletFlap" x1="143" y1="73" x2="210" y2="119" gradientUnits="userSpaceOnUse"><stop stopColor="#4A2B1C"/><stop offset="1" stopColor="#2B1A12"/></linearGradient></defs>
        <path d="M31 38.5 173 18c8-1 15 4.8 16.2 12.7l16 94.5c1.4 8.4-4.6 16.2-13 17.4L51 162c-9 1.3-17.4-4.8-18.9-13.8L12 59.4c-1.4-9 4.8-17.8 13.8-19.1Z" transform="translate(14 -20)" fill="url(#walletBack)" stroke="#D2AD87" strokeWidth="3" />
        <path d="M19 64.5c0-9.1 7.4-16.5 16.5-16.5H201c9.1 0 16.5 7.4 16.5 16.5v61c0 9.1-7.4 16.5-16.5 16.5h-165C26.4 142 19 134.6 19 125.5v-61Z" fill="url(#walletFront)" stroke="#D2AD87" strokeWidth="3" />
        <path d="M164 71h57v48h-57c-13.3 0-24-10.7-24-24s10.7-24 24-24Z" fill="url(#walletFlap)" stroke="#D2AD87" strokeWidth="3" />
        <circle cx="166" cy="95" r="5" fill="#F4B400" />
      </svg>
      <span className={styles.ground} />
    </div>
    <div className={styles.brand}><img src="/cryptoparley-splash-mark.webp" alt="" fetchPriority="high" decoding="async" /><strong>Crypto<span>Parlay</span></strong><small>YOUR NEXT MOVE STARTS HERE</small></div>
    <div className={styles.loading}><span /><span /><span /></div>
  </main>;
}

