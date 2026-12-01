import "./admin.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CryptoParlay Admin",
  applicationName: "CryptoParlay Admin",
  manifest: "/admin/manifest.webmanifest",
  appleWebApp: { capable: true, title: "CryptoParlay Admin", statusBarStyle: "default" },
};

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
