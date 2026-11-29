import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PergolaConfigurator } from "@/components/marketing-home/PergolaConfigurator";
import { DEFAULT_PERGOLA, pergolaFromQuery } from "@/lib/pergola";
import "@/components/marketing-home/terrace.css";

export const metadata: Metadata = {
  title: "Traverse, configurateur 3D",
  description: "Configurez la pergola Traverse. Dimensions, finitions, éclairage, options compatibles et récapitulatif de demande partagent une même configuration.",
  alternates: { canonical: "/fr/atelier" },
};

export default async function Atelier({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if ((await params).locale !== "fr") notFound();
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") query.set(key, value);
  }
  const config = pergolaFromQuery(query);
  return (
    <div className="terrace">
      <header className="terrace-header">
        <Link href="/fr" className="terrace-brand" aria-label="Accueil ARDLABS">ARDLABS<sup>®</sup></Link>
        <Link href="/fr#traverse" className="terrace-return">← Voir l’étude Traverse</Link>
      </header>
      <main className="terrace-main">
        <div className="terrace-intro">
          <div><p className="terrace-tag"><span></span> Démonstrateur ARDLABS</p><h1>Traverse<span>.</span></h1></div>
          <p>Une pergola bioclimatique à configurer. Explorez ses variantes, partagez votre version et joignez-la à une demande de projet.</p>
        </div>
        {!config && query.has("largeur") && <p role="status" className="terrace-invalid">Ce lien contient des options incompatibles. La configuration de départ est affichée.</p>}
        <PergolaConfigurator initial={config ?? DEFAULT_PERGOLA} />
      </main>
      <footer className="terrace-footer"><span>Traverse est un produit fictif, conçu pour cette démonstration.</span><Link href="/fr">Retour à ARDLABS ↗</Link></footer>
    </div>
  );
}
