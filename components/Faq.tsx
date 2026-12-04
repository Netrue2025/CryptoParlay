"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

const items = [
  ["How do deposits work?", "After creating an account, you receive your personal wallet details. Track deposit confirmations and credits in your transaction history."],
  ["How long do withdrawals take?", "The expected processing window is 1 to 24 hours. You can follow your request status in the app."],
  ["Can I stop copying a signal?", "Yes. Pause, resume, or stop a copied signal, and choose an allocation for each one."],
  ["How do referrals work?", "The referral network goes three tiers deep. Your referral earnings are tracked separately from your main wallet."],
  ["What are the membership levels?", "The three levels are Basic, Plus, and Premium. Your account shows your current level and its available benefits."],
  ["Is trading risk-free?", "No. Trading and copy trading involve risk and may result in the loss of capital. Only use funds you can afford to lose."],
];

export function Faq() {
  const [active, setActive] = useState<number | null>(0);
  return <section id="faq" className="section faq-section"><div className="container faq-container">
    <div className="section-heading"><div className="eyebrow">Good to know</div><h2>Questions, answered.</h2><p>The practical details before you get started.</p></div>
    <div className="faq-list">{items.map(([question, answer], index) => <article className={`faq-item${active === index ? " faq-item-open" : ""}`} key={question}>
      <button className="faq-question" type="button" onClick={() => setActive(active === index ? null : index)} aria-expanded={active === index}><span>{question}</span><ChevronDown size={18} /></button>
      {active === index && <p className="faq-answer">{answer}</p>}
    </article>)}</div>
  </div></section>;
}
