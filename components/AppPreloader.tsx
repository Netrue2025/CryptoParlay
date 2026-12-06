import styles from "./AppPreloader.module.css";

export function AppPreloader({ label = "Loading CryptoParlay…" }: { label?: string }) {
  return <main className={styles.screen} role="status" aria-live="polite" aria-label={label}>
    <div className={styles.content}>
      <video className={styles.loaderVideo} autoPlay loop muted playsInline preload="auto" poster="/crypto-loading-rat-poster.jpg" aria-hidden="true">
        <source src="/crypto-loading-rat-optimized.mp4" type="video/mp4" />
      </video>
      <span className={styles.wordmark}>CryptoParlay</span>
      <span className={styles.label}>{label}</span>
    </div>
  </main>;
}

export function InlineLoader({ label = "Loading" }: { label?: string }) {
  return <span className={styles.inlineSpinner} role="status" aria-label={label} />;
}
