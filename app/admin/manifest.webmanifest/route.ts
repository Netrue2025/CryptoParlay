import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    id: "/admin-app",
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
      { src: "/cryptoparley-logo.png", sizes: "1254x1254", type: "image/png", purpose: "any" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}
