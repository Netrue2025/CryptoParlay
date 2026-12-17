"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppLaunchSplash } from "../components/AppLaunchSplash";
import { clearAppClosedAt, getAppClosedAt, hasCompletedAppSetup } from "../lib/referral-install";
import { WelcomeCarousel } from "./WelcomeCarousel";

export function AppStartup() {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(false);
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      if (!live) return;
      if (!hasCompletedAppSetup()) { setShowIntro(true); return; }
      const email = window.localStorage.getItem("cryptoparley-quick-login-email");
      const closedAt = getAppClosedAt();
      const shouldQuickUnlock = Boolean(email && closedAt);
      if (shouldQuickUnlock) window.localStorage.setItem("cryptoparley-app-locked", "true");
      else window.localStorage.removeItem("cryptoparley-app-locked");
      clearAppClosedAt();
      router.replace(shouldQuickUnlock ? "/unlock" : "/sign-in");
    }, 4000);
    return () => { live = false; window.clearTimeout(timer); };
  }, [router]);
  return showIntro ? <WelcomeCarousel /> : <AppLaunchSplash />;
}
