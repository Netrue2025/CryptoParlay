import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { PwaBootstrap } from "../components/PwaBootstrap";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "CryptoParlay — Copy trading signals and referral earnings",
  description: "Copy trading signals and referral earnings in one wallet with CryptoParlay.",
  applicationName: "CryptoParlay",
  manifest: "/manifest.webmanifest?v=6",
  appleWebApp: { capable: true, title: "CryptoParlay", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: "/cryptoparley-icon-192.png?v=1", sizes: "192x192", type: "image/png" },
      { url: "/cryptoparley-icon-512.png?v=1", sizes: "512x512", type: "image/png" },
      { url: "/cryptoparley-icon.svg?v=3", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png?v=1", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "CryptoParlay — Copy trading signals and referral earnings",
    description: "Copy trading signals and referral earnings in one wallet with CryptoParlay.",
    type: "website",
    images: [{ url: "/cryptoparley-social-preview.png", width: 1254, height: 1254, alt: "CryptoParlay golden interlocking monogram" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CryptoParlay — Copy trading signals and referral earnings",
    description: "Copy trading signals and referral earnings in one wallet with CryptoParlay.",
    images: ["/cryptoparley-social-preview.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F8FAFC",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={inter.variable}>{children}<PwaBootstrap /></body></html>;
}
