"use client";

import { Check } from "lucide-react";
import styles from "./AuthSuccess.module.css";

export function AuthSuccess({ title, description, action, onContinue, pageClassName, secondaryAction, onSecondary, secondaryDisabled = false, error }: { title: string; description: string; action: string; onContinue: () => void; pageClassName?: string; secondaryAction?: string; onSecondary?: () => void; secondaryDisabled?: boolean; error?: string }) {
  return <main className={`${styles.page}${pageClassName ? ` ${pageClassName}` : ""}`}><section className={styles.card} aria-labelledby="success-title">
    <div className={styles.art} aria-hidden="true">{Array.from({ length: 12 }, (_, index) => <span className={styles.burst} key={index} />)}<div className={styles.check}><Check /></div></div>
    <header className={styles.heading}><h1 id="success-title">{title}</h1><p>{description}</p></header>
    {error && <p className={styles.error} role="alert">{error}</p>}
    <button className={styles.action} type="button" onClick={onContinue}>{action}</button>
    {secondaryAction && onSecondary && <button className={styles.secondaryAction} type="button" onClick={onSecondary} disabled={secondaryDisabled}>{secondaryAction}</button>}
  </section></main>;
}
