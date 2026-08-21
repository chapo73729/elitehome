"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { INSIGHTS, getInsight, localizeInsight } from "@/lib/insights";
import { PageHeaderFX } from "@/components/ui/PageHeaderFX";
import { Reveal } from "@/components/ui/Reveal";
import { ChapterNumeral } from "@/components/ui/ChapterNumeral";
import { useLang, type Lang } from "@/lib/lang";
import { copyText, toast } from "@/lib/toast";
import { scrollToTarget } from "@/components/layout/SmoothScroll";
import { SITE } from "@/lib/site";

const T = {
  en: {
    back: "← Insights",
    minRead: "min read",
    keepReading: "Keep reading",
    goFurther: "Go further",
    contents: "Contents",
    copyLink: "Copy link",
    copied: "Link copied",
  },
  fr: {
    back: "← Perspectives",
    minRead: "min de lecture",
    keepReading: "Poursuivre la lecture",
    goFurther: "Aller plus loin",
    contents: "Sommaire",
    copyLink: "Copier le lien",
    copied: "Lien copié",
  },
};

function fmt(date: string, lang: Lang) {
  return new Date(date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Thin accent progress bar pinned to the top edge — visible only while the
 *  article body is actually being read. */
function ReadingProgress({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end end"],
  });
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, mass: 0.4 });
  const opacity = useTransform(scrollYProgress, [0, 0.002, 0.998, 1], [0, 1, 1, 0]);
  return (
    <motion.div
      aria-hidden
      className="fixed inset-x-0 top-0 z-[90] h-[2px] origin-left bg-accent"
      style={{ scaleX, opacity }}
    />
  );
}

/** Fixed left contents rail (wide screens only) — mono index of the article's
 *  movements, with the active one lit. */
function ContentsRail({
  headings,
  label,
}: {
  headings: string[];
  label: string;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const els = headings
      .map((_, i) => document.getElementById(`s-${i + 1}`))
      .filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = els.indexOf(e.target as HTMLElement);
            if (idx >= 0) setActive(idx);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [headings]);

  return (
    <nav
      aria-label={label}
      className="fixed left-8 top-1/2 z-20 hidden w-52 -translate-y-1/2 2xl:block"
    >
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-fog">{label}</p>
      <ul className="mt-4 space-y-2.5">
        {headings.map((h, i) => (
          <li key={i}>
            <button
              type="button"
              data-cursor
              onClick={() => scrollToTarget(`#s-${i + 1}`)}
              className={`group flex w-full items-baseline gap-2.5 text-left transition-colors ${
                active === i ? "text-chalk" : "text-fog hover:text-mist"
              }`}
            >
              <span
                className={`font-mono text-[0.6rem] tabular-nums ${
                  active === i ? "text-accent" : ""
                }`}
              >
                {pad2(i + 1)}
              </span>
              <span className="text-[0.78rem] leading-snug">{h}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function InsightArticleView({ slug }: { slug: string }) {
  const lang = useLang();
  const t = T[lang];
  const articleRef = useRef<HTMLElement>(null);

  const base = getInsight(slug);
  if (!base) return null;
  const post = localizeInsight(base, lang);
  const num = pad2(INSIGHTS.findIndex((i) => i.slug === post.slug) + 1);

  // the two most recent OTHER posts — so new articles get inbound links
  const more = [...INSIGHTS]
    .filter((i) => i.slug !== post.slug)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 2)
    .map((p) => localizeInsight(p, lang));

  const share = async () => {
    const ok = await copyText(`${SITE.url}/${lang}/insights/${post.slug}`);
    if (ok) toast(t.copied, "✓");
  };

  return (
    <main className="relative">
      <ReadingProgress target={articleRef} />
      <ContentsRail headings={post.body.map((b) => b.heading)} label={t.contents} />

      {/* ---------- HEADER — ghost entry numeral, mono dateline register ---------- */}
      <section className="relative overflow-hidden pb-10 pt-40">
        <PageHeaderFX accent={post.accent} />
        <div className="container-x relative">
          <div className="mx-auto max-w-[44rem]">
            <Reveal>
              <LocaleLink
                href="/insights"
                data-cursor
                className="link-underline font-mono text-xs tracking-widest text-mist"
              >
                {t.back}
              </LocaleLink>
            </Reveal>

            <div className="relative mt-12">
              <ChapterNumeral n={num} label="insight" />
              <div className="relative z-10">
                <Reveal delay={0.05}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs tracking-widest text-fog">
                    <span className="text-accent tabular-nums">{num}</span>
                    <span style={{ color: post.accent }}>{post.category}</span>
                    <span>{fmt(post.date, lang)}</span>
                    <span>
                      {post.readingMinutes} {t.minRead}
                    </span>
                    <button
                      type="button"
                      data-cursor
                      onClick={share}
                      className="link-underline uppercase tracking-widest text-fog transition-colors hover:text-accent"
                    >
                      {t.copyLink}
                    </button>
                  </div>
                </Reveal>
                <Reveal delay={0.12}>
                  <h1 className="text-giant text-gradient mt-6 text-balance">
                    {post.title}
                  </h1>
                </Reveal>
                <Reveal delay={0.2}>
                  <p className="mt-6 text-balance text-lg leading-relaxed text-mist">
                    {post.excerpt}
                  </p>
                </Reveal>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- BODY — a single reading measure, numbered movements ---------- */}
      <article ref={articleRef} className="relative z-10 bg-void pb-24 pt-10">
        <div className="container-x">
          <div className="mx-auto max-w-[44rem]">
            {post.body.map((block, i) => (
              <section
                key={block.heading}
                id={`s-${i + 1}`}
                className={`scroll-mt-28 ${i === 0 ? "" : "mt-16 md:mt-20"}`}
              >
                <Reveal>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs text-accent tabular-nums">
                      {pad2(i + 1)}
                    </span>
                    <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
                  </div>
                  <h2 className="mt-5 max-w-xl text-balance font-display text-2xl font-semibold tracking-tight text-chalk md:text-3xl">
                    {block.heading}
                  </h2>
                </Reveal>
                <div className="mt-6 space-y-5">
                  {block.paragraphs.map((p, j) => (
                    <p
                      key={j}
                      className="text-[1.0625rem] leading-[1.85] text-mist"
                    >
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}

            {/* mono end mark — hardcoded, non-translatable instrument readout */}
            <div
              aria-hidden
              className="mt-16 flex items-center gap-4 font-mono text-[0.68rem] tracking-wider text-fog tabular-nums"
            >
              <span>
                <span className="text-accent">▮</span> end of entry {num}
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
            </div>

            {/* contextual bridge — each piece leads somewhere concrete */}
            {post.related && (
              <LocaleLink
                href={post.related}
                data-cursor
                className="group mt-10 inline-flex items-baseline gap-3 text-accent transition-colors hover:text-chalk"
              >
                <span className="font-mono text-xs uppercase tracking-[0.3em]">→</span>
                <span className="font-display text-base">{t.goFurther}</span>
              </LocaleLink>
            )}
          </div>
        </div>
      </article>

      {/* ---------- KEEP READING — hairline index rows, no cards ---------- */}
      <section className="relative z-10 bg-void pb-32">
        <div className="container-x">
          <div className="mx-auto max-w-[44rem]">
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="eyebrow">{t.keepReading}</span>
                <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
              </div>
            </Reveal>
            <ul className="mt-8 border-b border-white/[0.07]">
              {more.map((p, i) => (
                <Reveal as="li" key={p.slug} delay={i * 0.06} className="hairline-t">
                  <LocaleLink
                    href={`/insights/${p.slug}`}
                    data-cursor
                    className="group flex items-baseline gap-5 py-6"
                  >
                    <span className="font-mono text-xs text-accent tabular-nums">
                      {pad2(i + 1)}
                    </span>
                    <div className="flex-1">
                      <span
                        className="font-mono text-[0.65rem] uppercase tracking-[0.25em]"
                        style={{ color: p.accent }}
                      >
                        {p.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-chalk transition-transform duration-500 group-hover:translate-x-1">
                        {p.title}
                      </h3>
                    </div>
                    <span
                      aria-hidden
                      className="font-mono text-xs text-fog transition-all duration-500 group-hover:translate-x-1 group-hover:text-chalk"
                    >
                      →
                    </span>
                  </LocaleLink>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
