import type { MetadataRoute } from "next";
import { SITE, INDUSTRIES } from "@/lib/site";
import { INSIGHTS } from "@/lib/insights";
import { WORK } from "@/lib/work";
import { locales } from "@/lib/i18n";

/**
 * Every public path, emitted once per locale (prefixed) with hreflang
 * alternates linking the locale variants together.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // lastModified is only emitted where we have a REAL date (insight posts).
  // Stamping build time on every URL teaches crawlers to ignore the field.
  type Entry = {
    path: string;
    lastModified?: Date;
    changeFrequency: "weekly" | "monthly" | "yearly";
    priority: number;
  };

  const entries: Entry[] = [
    { path: "", changeFrequency: "monthly", priority: 1 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    ...INDUSTRIES.map((i) => ({
      path: `/services/${i.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...["about", "approach", "work", "careers", "contact", "security"].map((p) => ({
      path: `/${p}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...WORK.map((w) => ({
      path: `/work/${w.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    { path: "/insights", changeFrequency: "weekly", priority: 0.7 },
    ...INSIGHTS.map((i) => ({
      path: `/insights/${i.slug}`,
      lastModified: new Date(i.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...["imprint", "privacy", "terms"].map((p) => ({
      path: `/legal/${p}`,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];

  return entries.flatMap((e) =>
    locales.map((locale) => ({
      url: `${SITE.url}/${locale}${e.path}`,
      ...(e.lastModified ? { lastModified: e.lastModified } : {}),
      changeFrequency: e.changeFrequency,
      priority: e.priority,
      alternates: {
        languages: {
          ...Object.fromEntries(
            locales.map((l) => [l, `${SITE.url}/${l}${e.path}`])
          ),
          // mirror the page-level x-default (points at the English locale)
          "x-default": `${SITE.url}/en${e.path}`,
        },
      },
    }))
  );
}
