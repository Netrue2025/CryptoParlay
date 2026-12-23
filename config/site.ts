export const siteConfig = {
  name: "CryptoParlay",
  version: "1.0.0",
  apkUrl: "",
  apkSize: "28.3 MB",
  apkUpdated: "December 2026",
  appStoreUrl: "",
  googlePlayUrl: "",
  ANDROID_APK: true,
  publicUrl: process.env.NEXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === "production" ? "https://cryptoparlay.app" : "http://localhost:3000"),
  description: "Copy trading, crypto wallets, and three-tier referral earnings.",
};
