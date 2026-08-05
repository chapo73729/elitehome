"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Loader } from "@/components/loader/Loader";
import { Hero } from "@/components/sections/Hero";
import { Cinematic } from "@/components/sections/Cinematic";
import { GutterRuler } from "@/components/layout/GutterRuler";
import { Seam } from "@/components/layout/Seam";

/* Below-the-fold sections load as their own chunks (SSR HTML is unchanged —
   ssr:true keeps them in the server output). This pulls their weight — the
   world-map dot matrix, the siege scene glue, the brief flow — out of the
   page's critical JS without any visual difference. */
const AICore = dynamic(() => import("@/components/sections/AICore").then((m) => m.AICore));
const GlobalNetwork = dynamic(() => import("@/components/sections/GlobalNetwork").then((m) => m.GlobalNetwork));
const Partners = dynamic(() => import("@/components/sections/Partners").then((m) => m.Partners));
const Industries = dynamic(() => import("@/components/sections/Industries").then((m) => m.Industries));
const CyberSecurity = dynamic(() => import("@/components/sections/CyberSecurity").then((m) => m.CyberSecurity));
const Team = dynamic(() => import("@/components/sections/Team").then((m) => m.Team));
const Contact = dynamic(() => import("@/components/sections/Contact").then((m) => m.Contact));

/**
 * Homepage experience — a tight, cinematic flow over one continuous world.
 * Curated to a few strong beats: arrival, manifesto, intelligence, network,
 * industries, and the call to engage. Everything else lives on sub-pages.
 */
export function Experience() {
  const [ready, setReady] = useState(false);

  return (
    <>
      <Loader onComplete={() => setReady(true)} />
      <GutterRuler />
      <main className="relative">
        <Hero ready={ready} />
        <Cinematic />
        <Seam />
        <AICore />
        <Seam />
        <GlobalNetwork />
        <Seam />
        <Partners />
        <Industries />
        <Seam />
        <CyberSecurity />
        <Seam />
        <Team />
        <Seam />
        <Contact />
      </main>
    </>
  );
}
