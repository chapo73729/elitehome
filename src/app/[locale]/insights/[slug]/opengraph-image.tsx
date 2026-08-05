import { ImageResponse } from "next/og";
import { INSIGHTS } from "@/lib/insights";
import { SITE } from "@/lib/site";
import { locales } from "@/lib/i18n";

export const alt = "ARDLABS Insight";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    INSIGHTS.map((i) => ({ locale, slug: i.slug }))
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { slug } = await params;
  const post = INSIGHTS.find((i) => i.slug === slug);
  const title = post?.title ?? SITE.legal;
  const accent = post?.accent ?? "#4f8cff";
  const date = post
    ? new Date(post.date).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "2-digit",
      })
    : "";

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
            {post?.category ?? "Insights"}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 90, height: 4, background: accent, marginBottom: 28 }} />
          <div style={{ fontSize: title.length > 42 ? 64 : 84, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, maxWidth: 1000 }}>
            {title}
          </div>
          <div style={{ marginTop: 24, fontSize: 30, color: "#9a9aa3" }}>
            {post ? `${date} · ${post.readingMinutes} min` : date}
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
