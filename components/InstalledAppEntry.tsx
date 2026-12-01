"use client";

import { useEffect, useState } from "react";
import { AppLaunchSplash } from "./AppLaunchSplash";
import { isStandalonePwa } from "../lib/referral-install";
import { AppStartup } from "../pwa/AppStartup";

export function InstalledAppEntry() {
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const updateMode = () => {
      const standalone = isStandalonePwa();
      document.documentElement.toggleAttribute("data-installed-app", standalone);
      setInstalled(standalone);
    };
    updateMode();
    const displayMode = window.matchMedia("(display-mode: standalone)");
    displayMode.addEventListener("change", updateMode);
    return () => displayMode.removeEventListener("change", updateMode);
  }, []);

  return <div className="standalone-app-entry">{installed ? <AppStartup /> : <AppLaunchSplash />}</div>;
}
