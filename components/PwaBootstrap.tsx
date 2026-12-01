"use client";

import { useEffect } from "react";

export function PwaBootstrap() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator) || !window.isSecureContext) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then((registration) => registration.update()).catch((error) => {
      console.error("CryptoParlay service worker registration failed", error);
    });
  }, []);

  return null;
}
