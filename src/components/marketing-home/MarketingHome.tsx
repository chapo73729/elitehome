import Image from "next/image";
import Link from "next/link";
import { MarketingInteractions } from "./MarketingInteractions";
import "./marketing-home.css";

export function MarketingHome() {
  return (
    <div className="marketing-home">
      <a className="skip" href="#content-top">Aller au contenu</a>
      <header className="header" id="haut">
        <div className="wrap header-inner">
          <a className="brand" href="#haut" aria-label="ARDLABS, accueil"><i aria-hidden="true"></i>ARDLABS<sup>®</sup></a>
          <nav className="navigation" aria-label="Navigation principale">
            <a href="#services">Expertises</a><a href="#demos">Démonstrations</a><a href="#methode">Méthode</a>
          </nav>
          <a className="button button-small header-cta" href="#contact">Parler de mon projet <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <main id="content-top" tabIndex={-1}>
        <section className="hero" id="hero" aria-labelledby="titre">
          <div className="wrap hero-layout">
            <div className="hero-copy">
              <p className="kicker"><span></span> Studio web, création et IA</p>
              <h1 id="titre">Du premier regard <span>au premier contact.</span></h1>
              <p className="hero-description">Nous créons des sites web, des expériences 3D, des applications et des contenus IA pour vous aider à attirer de nouveaux clients et à mieux suivre vos demandes.</p>
              <div className="hero-actions">
                <a className="button button-primary" href="#contact">Parler de mon projet <span aria-hidden="true">↗</span></a>
                <a className="button button-text" href="#services">Explorer nos services <span aria-hidden="true">↓</span></a>
              </div>
            </div>

            <figure className="scene" id="scene">
              <div className="scene-visual">
                <Image id="scene-poster" width={1100} height={1100} priority sizes="(max-width: 730px) 100vw, 586px" src="/images/marketing-home/sculpture.jpg" alt="Anneau sculptural en métal noir aux reflets vert fluo" />
                <canvas id="scene-canvas" tabIndex={0} aria-label="Sculpture en trois dimensions, orientable avec les flèches" hidden></canvas>
              </div>
              <figcaption className="scene-caption">
                <span><i aria-hidden="true"></i> Sculpture numérique</span>
                <div className="scene-controls" data-js="" hidden>
                  <div id="rotation-controls" hidden>
                    <button className="icon-button" type="button" data-rotate="-1" aria-label="Tourner à gauche">←</button>
                    <button className="icon-button" type="button" data-rotate="1" aria-label="Tourner à droite">→</button>
                  </div>
                  <button className="button button-small scene-toggle" id="scene-toggle" type="button" aria-pressed="false" aria-controls="scene-canvas">Activer la 3D <span aria-hidden="true">↗</span></button>
                </div>
              </figcaption>
              <p className="scene-help" id="scene-status" role="status"></p>
            </figure>
          </div>
        </section>

        <section className="section wrap" id="services" aria-labelledby="services-title">
          <div className="section-head">
            <div><p className="kicker"><span></span> Expertises</p><h2 id="services-title">Que voulez-vous améliorer&nbsp;?</h2></div>
            <p>Un premier site, une campagne ou un outil pour votre équipe. Nous partons de votre besoin, quel que soit le point de départ.</p>
          </div>
          <div className="services">
            <article className="service">
              <span className="service-icon cube" aria-hidden="true">◇</span>
              <h3>Sites web et 3D</h3>
              <p>Présentez votre activité avec un site vitrine, une boutique ou un catalogue 3D. Nous pensons aussi au référencement pour que vos clients vous trouvent.</p>
              <a className="service-link" href="#contact" data-service="Sites web et 3D">Créer mon site <span aria-hidden="true">↗</span></a>
            </article>
            <article className="service">
              <span className="service-icon" aria-hidden="true">▤</span>
              <h3>Applications sur mesure</h3>
              <p>Facilitez les réservations, les commandes ou le travail de votre équipe avec une application web ou mobile.</p>
              <a className="service-link" href="#contact" data-service="Applications sur mesure">Créer mon application <span aria-hidden="true">↗</span></a>
            </article>
            <article className="service">
              <span className="service-icon" aria-hidden="true">✳</span>
              <h3>Images, vidéos et marketing</h3>
              <p>Créez des visuels produit, des vidéos courtes ou des mannequins virtuels, puis déclinez votre campagne pour votre site, vos réseaux et vos publicités.</p>
              <a className="service-link" href="#contact" data-service="Images, vidéos et marketing">Préparer ma campagne <span aria-hidden="true">↗</span></a>
            </article>
            <article className="service">
              <span className="service-icon" aria-hidden="true">⌘</span>
              <h3>CRM, IA et automatisation</h3>
              <p>Centralisez vos contacts et vos devis, automatisez les relances ou ajoutez un assistant ou un modèle IA adapté à vos besoins.</p>
              <a className="service-link" href="#contact" data-service="CRM, IA et automatisation">Organiser mon suivi client <span aria-hidden="true">↗</span></a>
            </article>
          </div>
        </section>

        <section className="demo-section" id="demos" aria-labelledby="demo-title">
          <div className="section wrap">
            <div className="section-head">
              <div><p className="kicker"><span></span> Démonstrations</p><h2 id="demo-title">Du concret, à essayer.</h2></div>
              <p>Une campagne en plusieurs formats et un exemple de suivi commercial. Ces démonstrations utilisent des projets et des données fictifs.</p>
            </div>
            <div className="demos">
              <article className="demo-card">
                <div className="campaign-stage">
                  <div className="campaign-frame" id="campaign-frame" data-format="wide">
                    <Image src="/images/marketing-home/campagne.jpg" sizes="(max-width: 730px) 100vw, 650px" alt="Flacon ivoire sur un socle de roche volcanique, éclairé par un rayon de soleil" width={1200} height={800} decoding="async" loading="lazy" />
                  </div>
                </div>
                <div className="demo-body">
                  <h3>Une campagne, trois formats</h3>
                  <p>Essayez le même visuel en bannière, en publication carrée et en story.</p>
                  <div className="demo-options" role="group" aria-label="Format du visuel" data-js="" hidden>
                    <button type="button" data-format="wide" aria-pressed="true">Bannière</button>
                    <button type="button" data-format="square" aria-pressed="false">Carré</button>
                    <button type="button" data-format="story" aria-pressed="false">Story</button>
                  </div>
                </div>
              </article>

              <article className="demo-card">
                <div className="crm-stage">
                  <div className="crm" id="crm-demo">
                    <div className="crm-title"><span className="crm-mark" aria-hidden="true">↗</span><strong>Suivi des demandes</strong></div>
                    <div className="crm-filters demo-options" role="group" aria-label="Filtrer les demandes" data-js="" hidden>
                      <button type="button" data-filter="toutes" aria-pressed="true">Toutes</button>
                      <button type="button" data-filter="relance" aria-pressed="false">À relancer</button>
                      <button type="button" data-filter="devis" aria-pressed="false">Devis envoyé</button>
                    </div>
                    <ul className="crm-rows">
                      <li data-etat="relance"><div><strong>Atelier Noroît</strong><small>Refonte de site</small></div><span className="crm-badge follow">À relancer</span></li>
                      <li data-etat="devis"><div><strong>Maison Épure</strong><small>Campagne produit</small></div><span className="crm-badge">Devis envoyé</span></li>
                      <li data-etat="nouveau"><div><strong>Studio Sillage</strong><small>Application de réservation</small></div><span className="crm-badge">Nouveau</span></li>
                    </ul>
                    <p id="crm-status" className="sr-only" role="status"></p>
                  </div>
                </div>
                <div className="demo-body">
                  <h3>Vos prospects au même endroit</h3>
                  <p>Filtrez les demandes par étape pour savoir qui relancer et quels devis sont partis.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="section wrap method" id="methode" aria-labelledby="method-title">
          <div className="section-head">
            <div><p className="kicker"><span></span> Méthode</p><h2 id="method-title">De l’idée à la mise en ligne.</h2></div>
            <p>Vous validez les choix à chaque étape et voyez tôt ce qui prend forme.</p>
          </div>
          <ol className="steps">
            <li><span>01</span><h3>On définit votre objectif</h3><p>Nous clarifions ce que vous voulez obtenir, avec votre public, votre budget et vos délais en tête.</p></li>
            <li><span>02</span><h3>Vous voyez un prototype</h3><p>Vous pouvez tester le parcours ou voir un premier visuel avant la production complète.</p></li>
            <li><span>03</span><h3>On lance et on mesure</h3><p>Nous préparons la mise en ligne et choisissons avec vous les indicateurs qui comptent, comme les demandes ou les réservations.</p></li>
          </ol>

          <div className="faq">
            <h3>Questions fréquentes</h3>
            <div>
              <details><summary>Puis-je vous confier la refonte de mon site actuel&nbsp;?</summary><p>Oui. Nous regardons ce qui mérite d’être repris, les pages déjà référencées et les étapes à simplifier pour vos visiteurs.</p></details>
              <details><summary>La 3D est-elle adaptée au mobile&nbsp;?</summary><p>Nous adaptons la scène à l’écran et prévoyons une version statique si l’appareil ne peut pas l’afficher ou si le visiteur le préfère.</p></details>
              <details><summary>Je ne sais pas encore de quel service j’ai besoin. Par où commencer&nbsp;?</summary><p>Décrivez votre activité et ce que vous aimeriez améliorer. Nous vous aidons à définir un premier projet adapté à cet objectif.</p></details>
            </div>
          </div>
        </section>

        <section className="contact-section" id="contact" aria-labelledby="contact-title">
          <div className="wrap contact-layout">
            <div>
              <p className="kicker"><span></span> Contact</p>
              <h2 id="contact-title">Parlons de<br />votre projet.</h2>
              <p>Vous avez un objectif ou simplement une idée&nbsp;? Dites-nous ce que vous aimeriez améliorer.</p>
              <a className="contact-email" href="mailto:info@ardlabs.eu">info@ardlabs.eu <span aria-hidden="true">↗</span></a>
              <Link className="online-contact" href="/fr/contact">Utiliser le formulaire en ligne <span aria-hidden="true">↗</span></Link>
            </div>
            <form aria-label="Votre projet" className="contact-form" id="contact-form" data-js="" hidden>
              <div className="form-row">
                <label>Votre nom <input name="nom" autoComplete="name" maxLength={120} required /></label>
                <label>Votre e-mail <input name="courriel" type="email" autoComplete="email" maxLength={160} required /></label>
              </div>
              <label>Votre besoin
                <select name="service" id="service-select">
                  <option value="À définir">À définir ensemble</option>
                  <option>Sites web et 3D</option><option>Applications sur mesure</option><option>Images, vidéos et marketing</option><option>CRM, IA et automatisation</option><option>Plusieurs services</option>
                </select>
              </label>
              <div className="sr-only" aria-hidden="true"><label>Entreprise<input name="company" autoComplete="off" tabIndex={-1} /></label></div>
              <label>Votre projet <textarea name="projet" rows={4} maxLength={4000} placeholder="Votre activité, votre objectif, une date si vous en avez une…" required></textarea></label>
              <button className="button button-primary" type="submit">Envoyer ma demande <span aria-hidden="true">↗</span></button>
              <p className="form-note">ARDLABS utilise ces informations pour répondre à votre demande. <Link href="/fr/legal/privacy">Politique de confidentialité</Link></p>
              <p className="form-status" id="form-status" role="status"></p>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <a className="brand" href="#haut" aria-label="ARDLABS, retour en haut"><i aria-hidden="true"></i>ARDLABS<sup>®</sup></a>
          <nav aria-label="Liens du studio">
            <Link href="/fr/about">À propos</Link><Link href="/fr/work">Études de cas</Link><Link href="/fr/services">Ingénierie et cloud</Link><Link href="/fr/legal/imprint">Mentions légales</Link><Link href="/fr/legal/privacy">Confidentialité</Link><Link href="/en" lang="en">English</Link>
          </nav>
        </div>
      </footer>
      <MarketingInteractions />
    </div>
  );
}
