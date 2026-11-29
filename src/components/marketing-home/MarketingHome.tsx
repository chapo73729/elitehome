import Image from "next/image";
import Link from "next/link";
import { MarketingInteractions } from "./MarketingInteractions";
import "./marketing-home.css";

const services = [
  { name: "Sites web et 3D", details: "Visites immersives, catalogues et configurateurs. Vos clients voient le produit, essaient les variantes et retrouvent leur choix au moment du devis.", action: "Parler de mon site" },
  { name: "Applications sur mesure", details: "Réservations, portails clients et outils d’équipe qui exploitent les données de vos services et de votre catalogue.", action: "Parler de mon application" },
  { name: "Images, vidéos et marketing", details: "Direction artistique, images produit, mannequins virtuels, vidéos et campagnes IA déclinées pour votre site et vos publicités.", action: "Parler de ma campagne" },
  { name: "CRM, IA et automatisation", details: "Vos demandes arrivent avec le bon contexte. Votre équipe retrouve l’historique, attribue les dossiers et prépare ses relances.", action: "Parler de mon suivi client" },
];

export function MarketingHome() {
  return (
    <div className="marketing-home">
      <a className="mh-skip" href="#content-top">Aller au contenu</a>
      <header className="mh-header" id="haut">
        <div className="mh-wrap mh-header-inner">
          <a className="mh-brand" href="#haut" aria-label="ARDLABS, accueil"><i aria-hidden="true" />ARDLABS<sup>®</sup></a>
          <nav aria-label="Navigation principale"><a href="#traverse">Démonstration</a><a href="#services">Expertises</a><a href="#methode">Méthode</a></nav>
          <a className="mh-button mh-header-cta" href="#contact">Parlons projet <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main id="content-top" tabIndex={-1}>
        <section className="mh-hero" id="hero" aria-labelledby="titre">
          <div className="mh-hero-image">
            <Image src="/images/marketing-home/terrasse.webp" fill priority sizes="100vw" alt="Pergola en graphite et éclairage intégré sur une terrasse au crépuscule" />
          </div>
          <div className="mh-wrap mh-hero-layout">
            <div className="mh-hero-copy">
              <p className="mh-tag"><span /> Studio web, 3D et IA</p>
              <h1 id="titre">Du produit<br /> au <em>devis.</em></h1>
              <p>Sites 3D, applications et campagnes IA pour présenter vos produits, qualifier les demandes et les transmettre à votre équipe.</p>
              <div className="mh-hero-actions">
                <a className="mh-button mh-primary" href="#contact">Parler de mon projet <span aria-hidden="true">↗</span></a>
                <Link className="mh-button mh-quiet" href="/fr/atelier">Essayer le configurateur <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <Link className="mh-hero-note" href="/fr/atelier"><span>Traverse</span> Démonstration 3D <b aria-hidden="true">↗</b></Link>
          </div>
        </section>

        <section className="mh-wrap mh-section mh-case" id="traverse" aria-labelledby="traverse-title">
          <div className="mh-case-image" id="demos">
            <Image src="/images/marketing-home/assemblage.webp" fill sizes="(max-width: 770px) 100vw, 54vw" alt="Détail de l’assemblage en aluminium et des lames orientables de Traverse" />
          </div>
          <div className="mh-case-copy">
            <p className="mh-tag"><span /> Étude interne · Pergola Traverse</p>
            <h2 id="traverse-title">Ce que votre client choisit, votre équipe le reçoit.</h2>
            <p>Configurez une pergola. Le modèle se redimensionne, les options incompatibles se désactivent et le lien conserve votre sélection. La demande de devis reprend la référence, les dimensions et les équipements.</p>
            <ol className="mh-case-steps">
              <li>Configurer en 3D</li><li>Partager le lien</li><li>Joindre la sélection au brief</li>
            </ol>
            <Link href="/fr/atelier" className="mh-button mh-primary">Configurer Traverse <span aria-hidden="true">↗</span></Link>
          </div>
        </section>

        <section className="mh-services" id="services" aria-labelledby="services-title">
          <div className="mh-wrap mh-section">
            <div className="mh-section-head">
              <div><p className="mh-tag"><span /> Expertises</p><h2 id="services-title">De quoi avez-vous besoin&nbsp;?</h2></div>
              <p>Un site pour lancer un produit, une application pour le gérer ou une campagne pour le faire connaître.</p>
            </div>
            <div className="mh-service-list">
              {services.map(service => <article className="mh-service" key={service.name}>
                <h3>{service.name}</h3><p>{service.details}</p>
                <a href="#contact" data-service={service.name}>{service.action} <span aria-hidden="true">↗</span></a>
              </article>)}
            </div>
          </div>
        </section>

        <section className="mh-wrap mh-section mh-method" id="methode" aria-labelledby="method-title">
          <div id="manifesto">
            <p className="mh-tag"><span /> Méthode</p><h2 id="method-title">Du brief à la mise en ligne.</h2>
          </div>
          <ol>
            <li><h3>Votre objectif</h3><p>On définit le parcours à améliorer, les données disponibles et le résultat à mesurer.</p></li>
            <li><h3>Une première version à essayer</h3><p>Vous testez une scène, un visuel ou un parcours sur vos produits avant la production complète.</p></li>
            <li><h3>La mise en service</h3><p>On vérifie le résultat sur mobile et ordinateur, puis la transmission au catalogue ou à votre outil de suivi.</p></li>
          </ol>
        </section>

        <section className="mh-contact" id="contact" aria-labelledby="contact-title">
          <div className="mh-wrap mh-section mh-contact-layout">
            <div>
              <h2 id="contact-title">Qu’est-ce que vous voulez lancer&nbsp;?</h2>
              <p>Un lien vers votre site, une référence produit ou quelques lignes sur votre besoin nous donnent de quoi commencer.</p>
              <a className="mh-email" href="mailto:info@ardlabs.eu">info@ardlabs.eu ↗</a>
              <Link className="mh-contact-alt" href="/fr/contact">Autre accès au formulaire ↗</Link>
            </div>
            <form className="mh-contact-form" aria-label="Parler de votre projet" id="contact-form" data-js="" hidden>
              <div className="mh-form-row">
                <label>Votre nom <input name="nom" autoComplete="name" maxLength={120} required /></label>
                <label>Votre e-mail <input name="courriel" type="email" autoComplete="email" maxLength={160} required /></label>
              </div>
              <label>Votre besoin
                <select name="service" id="service-select">
                  <option value="À définir">À définir ensemble</option>
                  {services.map(service => <option key={service.name}>{service.name}</option>)}
                  <option>Plusieurs services</option>
                </select>
              </label>
              <label className="mh-visually-hidden" aria-hidden="true">Entreprise<input name="company" autoComplete="off" tabIndex={-1} /></label>
              <label>Votre projet <textarea name="projet" rows={4} maxLength={4000} placeholder="Par exemple, aider vos clients à configurer un produit avant de demander un devis." required /></label>
              <button className="mh-button mh-inverse" type="submit">Envoyer ma demande <span aria-hidden="true">↗</span></button>
              <p className="mh-form-note">Ces données servent à répondre à votre demande. <Link href="/fr/legal/privacy">Confidentialité</Link></p>
              <p className="mh-form-status" id="form-status" role="status" />
            </form>
          </div>
        </section>
      </main>
      <footer className="mh-footer">
        <div className="mh-wrap mh-footer-inner">
          <a className="mh-brand" href="#haut" aria-label="ARDLABS, retour en haut"><i aria-hidden="true" />ARDLABS<sup>®</sup></a>
          <nav aria-label="Liens du studio"><Link href="/fr/about">Le studio</Link><Link href="/fr/work">Études de cas</Link><Link href="/fr/legal/imprint">Mentions légales</Link><Link href="/fr/legal/privacy">Confidentialité</Link><Link href="/en" lang="en">English</Link></nav>
        </div>
      </footer>
      <MarketingInteractions />
    </div>
  );
}
