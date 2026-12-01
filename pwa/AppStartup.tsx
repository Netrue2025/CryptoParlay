"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AppLaunchSplash } from "../components/AppLaunchSplash";
import { hasCompletedAppSetup } from "../lib/referral-install";
import { WelcomeCarousel } from "./WelcomeCarousel";

export function AppStartup() {
  const router = useRouter();
  const [showIntro, setShowIntro] = useState(false);
  useEffect(() => {
    let live = true;
    const checkEntry = (): string | null => {
      return hasCompletedAppSetup() ? "/sign-in" : null;
    };
    const destination = checkEntry();
    const showFirstLaunchTour = new Promise<void>((resolve) => window.setTimeout(resolve, destination ? 0 : 4000));
    void showFirstLaunchTour.then(() => {
      if (!live) return;
      if (destination) router.replace(destination);
      else setShowIntro(true);
    });
    return () => { live = false; };
  }, [router]);
  return showIntro ? <WelcomeCarousel /> : <AppLaunchSplash />;
}
