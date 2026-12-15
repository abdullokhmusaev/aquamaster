import { ImageResponse } from "next/og";

import { BRAND_NAME } from "~/content/site";
import { routing } from "~/i18n/routing";

// Default OpenGraph image for every page (until the owner provides photos). Latin-only text:
// the built-in OG font has no Cyrillic, so the same image serves both locales.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "AQUA MASTER — 24/7";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          color: "white",
          background: "linear-gradient(135deg, #0b6b6b 0%, #062b2d 100%)",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>{BRAND_NAME}</div>
        <div style={{ fontSize: 48, marginTop: 24, color: "#9de7e0" }}>Akvarium xizmatlari · 24/7</div>
        <div style={{ fontSize: 36, marginTop: 16, color: "#cdf3ef" }}>Toshkent · Tashkent</div>
      </div>
    ),
    size,
  );
}
