import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { TrustStrip } from "../components/TrustStrip";
import { Features } from "../components/Features";
import { Levels } from "../components/Levels";
import { HowItWorks } from "../components/HowItWorks";
import { InstallSteps } from "../components/InstallSteps";
import { Faq } from "../components/Faq";
import { RiskDisclosure } from "../components/RiskDisclosure";
import { ScrollReveal } from "../components/ScrollReveal";
import { ReferralEntryRouter } from "../components/ReferralEntryRouter";
import { SupportChat } from "../pwa/SupportChat";
import { InstalledAppEntry } from "../components/InstalledAppEntry";

export default function Page() {
  return <><InstalledAppEntry /><div className="landing-site" data-theme="light"><ReferralEntryRouter /><Header />
    <main className="landing-main"><Hero />
      <ScrollReveal><TrustStrip /></ScrollReveal>
      <ScrollReveal><Features /></ScrollReveal>
      <ScrollReveal><Levels /></ScrollReveal>
      <ScrollReveal><HowItWorks /></ScrollReveal>
      <ScrollReveal><InstallSteps /></ScrollReveal>
      <ScrollReveal><Faq /></ScrollReveal>
      <ScrollReveal><RiskDisclosure /></ScrollReveal>
    </main>
    <Footer /><SupportChat mode="guest" />
  </div></>;
}
