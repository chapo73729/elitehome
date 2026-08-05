import { ImageResponse } from "next/og";
import { locales, isLocale, defaultLocale, type AppLocale } from "@/lib/i18n";
import { pageMeta } from "@/lib/meta";

export const alt = "ARDLABS Security posture";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: AppLocale = isLocale(raw) ? raw : defaultLocale;
  const { title } = pageMeta("security", locale);
  const accent = "#4f8cff";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#050505",
          backgroundImage: `radial-gradient(60% 70% at 80% 10%, ${accent}33, transparent 60%)`,
          padding: 80,
          fontFamily: "sans-serif",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#9a9aa3" }}>
          <span style={{ fontWeight: 700, letterSpacing: -1 }}>
            ARDLABS<span style={{ color: accent }}>®</span>
          </span>
          <span style={{ letterSpacing: 8, textTransform: "uppercase", fontSize: 22 }}>
            Security
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 90, height: 4, background: accent, marginBottom: 28 }} />
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 }}>
            {title}
          </div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#9a9aa3" }}>
            Verifiable from outside · HSTS · CSP · security.txt
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
