import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import { siteConfig } from "../config/site";
import { PwaBootstrap } from "../components/PwaBootstrap";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.publicUrl),
  title: "CryptoParlay — Copy trading signals and referral earnings",
  description: siteConfig.description,
  applicationName: "CryptoParlay",
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest?v=7",
  appleWebApp: { capable: true, title: "CryptoParlay", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/cryptoparley-icon-192.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/cryptoparley-icon-512.png?v=2", sizes: "512x512", type: "image/png" },
      { url: "/cryptoparley-icon.svg?v=4", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    url: siteConfig.publicUrl,
    siteName: "CryptoParlay",
    title: "CryptoParlay — Copy trading signals and referral earnings",
    description: siteConfig.description,
    type: "website",
    images: [{ url: "/cryptoparley-social-preview.png", width: 1254, height: 1254, type: "image/png", alt: "CryptoParlay golden interlocking monogram" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CryptoParlay — Copy trading signals and referral earnings",
    description: siteConfig.description,
    images: ["/cryptoparley-social-preview.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8FAFC",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={inter.variable}>
    <Script id="cryptoparley-install-prompt-capture" strategy="beforeInteractive">{`window.addEventListener("beforeinstallprompt",function(event){event.preventDefault();window.__cryptoparleyInstallPrompt=event;window.dispatchEvent(new Event("cryptoparley-install-prompt"));});`}</Script>
    {children}<PwaBootstrap />
  </body></html>;
}
