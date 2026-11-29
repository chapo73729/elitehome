"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import {
  formatEstimate, metres, PERGOLA_DEPTHS, PERGOLA_FINISHES, PERGOLA_WIDTHS,
  pergolaPath, SCREEN_LIMIT, summarizePergola, type PergolaConfig, type PergolaFinish,
} from "@/lib/pergola";
import { PergolaViewer } from "./PergolaViewer";

export function PergolaConfigurator({ initial }: { initial: PergolaConfig }) {
  const [config, setConfig] = useState(initial);
  const [share, setShare] = useState<"idle" | "copied" | "manual">("idle");
  const [notice, setNotice] = useState("");
  const [showRequest, setShowRequest] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState("");
  const [confirmed, setConfirmed] = useState("");
  const busy = useRef(false);
  const request = useRef<HTMLElement>(null);
  const summary = summarizePergola(config);
  const screenAllowed = config.width <= SCREEN_LIMIT;
  const sharedPath = pergolaPath(config);

  function change(next: PergolaConfig) {
    const removedScreen = next.screen && next.width > SCREEN_LIMIT;
    const valid = removedScreen ? { ...next, screen: false } : next;
    setNotice(removedScreen ? "Le store frontal a été retiré. Il équipe les modèles jusqu’à 4,20 m." : "");
    setConfig(valid);
    setShare("idle");
    if (confirmed) {
      setConfirmed("");
      setStatus("");
    }

    const address = new URL(window.location.href);
    const options = new URL(pergolaPath(valid), address.origin);
    for (const [key, value] of options.searchParams) address.searchParams.set(key, value);
    window.history.replaceState(null, "", address);
  }

  async function copyLink() {
    const link = new URL(sharedPath, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setShare("copied");
    } catch {
      setShare("manual");
    }
  }

  function openRequest() {
    setShowRequest(true);
    requestAnimationFrame(() => request.current?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || confirmed) return;
    const values = new FormData(event.currentTarget);
    const payload = {
      name: String(values.get("name")).trim(),
      email: String(values.get("email")).trim(),
      message: String(values.get("message")).trim(),
      company: String(values.get("company") ?? ""),
      domain: "Site 3D et configurateur",
      configuration: config,
    };
    if (!payload.name || !payload.message) {
      setStatus("Indiquez votre nom et ce que vous souhaitez réaliser.");
      return;
    }

    busy.current = true;
    setSending(true);
    setStatus("Transmission en cours…");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error("contact_failed");
      setConfirmed(result.reference ?? summary.reference);
      setStatus("Votre demande et sa configuration ont été transmises.");
    } catch {
      setStatus("La transmission a échoué. Votre configuration et votre message sont toujours disponibles. Vous pouvez réessayer.");
    } finally {
      busy.current = false;
      setSending(false);
    }
  }

  return (
    <>
      <div className="terrace-tool">
        <PergolaViewer config={config} />
        <aside className="terrace-options" aria-labelledby="option-title">
          <h2 id="option-title">Votre configuration</h2>
          <fieldset disabled={sending}>
            <legend>Largeur</legend>
            <div className="terrace-sizes">
              {PERGOLA_WIDTHS.map(width => <button key={width} type="button" aria-pressed={config.width === width} onClick={() => change({ ...config, width })}>{metres(width)}</button>)}
            </div>
          </fieldset>
          <fieldset disabled={sending}>
            <legend>Profondeur</legend>
            <div className="terrace-sizes">
              {PERGOLA_DEPTHS.map(depth => <button key={depth} type="button" aria-pressed={config.depth === depth} onClick={() => change({ ...config, depth })}>{metres(depth)}</button>)}
            </div>
          </fieldset>
          <fieldset disabled={sending}>
            <legend>Finition</legend>
            <div className="terrace-finishes">
              {(Object.keys(PERGOLA_FINISHES) as PergolaFinish[]).map(finish => {
                const material = PERGOLA_FINISHES[finish];
                return <button key={finish} type="button" aria-pressed={config.finish === finish} onClick={() => change({ ...config, finish })}>
                  <i aria-hidden="true" style={{ backgroundColor: material.swatch }} />{material.label}
                </button>;
              })}
            </div>
          </fieldset>
          <fieldset className="terrace-addons" disabled={sending}>
            <legend>Équipement</legend>
            <label><input type="checkbox" checked={config.led} onChange={event => change({ ...config, led: event.target.checked })} /> <span>Éclairage intégré</span></label>
            <label><input type="checkbox" disabled={!screenAllowed} checked={config.screen} aria-describedby={!screenAllowed ? "terrace-screen-note" : undefined} onChange={event => change({ ...config, screen: event.target.checked })} /> <span>Store frontal</span></label>
            {!screenAllowed && <p id="terrace-screen-note" className="terrace-option-note">Store frontal disponible jusqu’à 4,20 m.</p>}
            <p className="terrace-visually-hidden" role="status">{notice}</p>
          </fieldset>

          <div className="terrace-totals">
            <div><p>{summary.bays} {summary.bays === 1 ? "travée" : "travées"} · {summary.finish}</p><strong aria-live="polite">{formatEstimate(summary.total)} <small>HT</small></strong></div>
            <p>Tarif fictif du démonstrateur, hors pose.</p>
          </div>
          <div className="terrace-actions">
            <button className="terrace-button terrace-button-primary" type="button" onClick={openRequest} aria-expanded={showRequest} aria-controls="terrace-request">Parler d’un projet similaire <span aria-hidden="true">↗</span></button>
            <button className="terrace-button" type="button" onClick={copyLink}>Copier le lien <span aria-hidden="true">↗</span></button>
          </div>
          {share === "copied" && <p className="terrace-option-note" role="status">Lien copié avec toutes vos options.</p>}
          {share === "manual" && <label className="terrace-share-label">Lien à partager<input readOnly value={new URL(sharedPath, window.location.origin).href} onFocus={event => event.currentTarget.select()} /></label>}
        </aside>
      </div>

      {showRequest && (
        <section className="terrace-request" id="terrace-request" ref={request} tabIndex={-1} aria-labelledby="terrace-request-title">
          <div>
            <p className="terrace-tag">Votre brief ARDLABS</p>
            <h2 id="terrace-request-title">Décrivez le projet que vous voulez lancer.</h2>
            <p>Le lien et les options de votre configuration accompagnent le message adressé à ARDLABS.</p>
            <dl className="terrace-brief-summary">
              <div><dt>Référence</dt><dd>{summary.reference}</dd></div>
              <div><dt>Dimensions</dt><dd>{summary.dimensions}</dd></div>
              <div><dt>Finition</dt><dd>{summary.finish}</dd></div>
            </dl>
          </div>
          {confirmed ? <p className="terrace-message" role="status">{status} Référence {confirmed}.</p> : (
            <form className="terrace-brief-form" aria-label="Votre demande" onSubmit={submit}>
              <label>Votre nom <input name="name" autoComplete="name" maxLength={120} required /></label>
              <label>Votre e-mail <input name="email" type="email" autoComplete="email" maxLength={160} required /></label>
              <label>Votre objectif <textarea name="message" rows={4} maxLength={4000} required /></label>
              <label className="terrace-visually-hidden" aria-hidden="true">Entreprise <input name="company" autoComplete="off" tabIndex={-1} /></label>
              <button className="terrace-button terrace-button-primary" disabled={sending} type="submit">Envoyer à ARDLABS <span aria-hidden="true">↗</span></button>
              <p className="terrace-option-note">Ces données servent à répondre à votre message. <Link href="/fr/legal/privacy">Confidentialité</Link></p>
              <p className="terrace-message" role="status">{status}</p>
            </form>
          )}
        </section>
      )}
    </>
  );
}
