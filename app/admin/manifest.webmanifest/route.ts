import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    id: "/admin",
    name: "CryptoParlay Admin",
    short_name: "CP Admin",
    description: "CryptoParlay administrator console and account alerts.",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#F5F6F7",
    theme_color: "#245B3C",
    icons: [
      { src: "/cryptoparley-icon-192.png?v=2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/cryptoparley-icon-512.png?v=2", sizes: "512x512", type: "image/png", purpose: "any maskable" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}
