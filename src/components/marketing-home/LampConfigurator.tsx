"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ArcFinish, ArcLight, createArcScene } from "./arc-scene";

const finishes = { graphite: "Graphite", titane: "Titane" };
const lights = { citron: "Vert fluo", ivoire: "Blanc chaud" };
type ArcScene = ReturnType<typeof createArcScene>;

export function LampConfigurator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ArcScene | null>(null);
  const dragX = useRef<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [finish, setFinish] = useState<ArcFinish>("graphite");
  const [light, setLight] = useState<ArcLight>("citron");
  const [technical, setTechnical] = useState(false);
  const ready = state === "ready";

  useEffect(() => {
    if (!attempt || !canvasRef.current || !stageRef.current) return;
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    let live = true;
    const onContextLost = () => setState("error");
    canvas.addEventListener("webglcontextlost", onContextLost);
    import("./arc-scene").then(({ createArcScene }) => {
      if (!live) return;
      sceneRef.current = createArcScene(canvas, stage);
      setState("ready");
    }).catch(() => {
      if (live) setState("error");
    });
    return () => {
      live = false;
      canvas.removeEventListener("webglcontextlost", onContextLost);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [attempt]);

  useEffect(() => {
    if (ready) sceneRef.current?.configure(finish, light, technical);
  }, [ready, finish, light, technical]);

  useEffect(() => {
    if (ready) canvasRef.current?.focus({ preventScroll: true });
  }, [ready]);

  function start() {
    setState("loading");
    setAttempt(previous => previous + 1);
  }

  function rotate(delta: number) {
    sceneRef.current?.rotate(delta);
  }

  return (
    <article className="arc-configurator" data-arc-finish={finishes[finish]}>
      <div className="arc-stage" ref={stageRef} data-mode={ready && technical ? "wire" : "product"}>
        <div className="arc-poster" hidden={ready}>
          <Image src="/images/marketing-home/arc-studio.webp" alt="Silhouette de la lampe Arc allumée en vert" fill sizes="(max-width: 730px) 100vw, 850px" />
        </div>
        <canvas
          ref={canvasRef}
          id="arc-canvas"
          hidden={!ready}
          tabIndex={0}
          aria-label="Lampe Arc en 3D. Tournez avec la flèche gauche ou droite."
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            dragX.current = event.clientX;
          }}
          onPointerMove={event => {
            if (dragX.current === null || !event.isPrimary) return;
            rotate((event.clientX - dragX.current) * .012);
            dragX.current = event.clientX;
          }}
          onLostPointerCapture={() => { dragX.current = null; }}
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            rotate(event.key === "ArrowLeft" ? -.26 : .26);
          }}
        />
        {ready && (
          <div className="arc-stage-bar">
            <p>{technical ? "Maillage technique" : "Lampe Arc"}</p>
            <div role="group" aria-label="Tourner le modèle">
              <button className="icon-button" type="button" onClick={() => rotate(-.26)} aria-label="Tourner à gauche">←</button>
              <button className="icon-button" type="button" onClick={() => rotate(.26)} aria-label="Tourner à droite">→</button>
            </div>
          </div>
        )}
      </div>

      <div className="arc-controls">
        <p className="demo-step">01 / Configurer</p>
        <h3>Arc, sous<br />tous les angles.</h3>
        <p>Changez la finition et la lumière. Passez du maillage au rendu pour voir comment la forme a été construite.</p>
        {ready ? (
          <div className="arc-options">
            <div role="group" aria-label="Mode d’affichage">
              <button type="button" aria-pressed={technical} onClick={() => setTechnical(true)}>Maillage</button>
              <button type="button" aria-pressed={!technical} onClick={() => setTechnical(false)}>Rendu</button>
            </div>
            <div role="group" aria-label="Finition de la lampe">
              {(Object.keys(finishes) as ArcFinish[]).map(value => (
                <button key={value} type="button" aria-pressed={finish === value} onClick={() => { setFinish(value); setTechnical(false); }}>
                  <i className={`arc-dot ${value}`} aria-hidden="true" />{finishes[value]}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Couleur de la lumière">
              {(Object.keys(lights) as ArcLight[]).map(value => (
                <button key={value} type="button" aria-pressed={light === value} onClick={() => setLight(value)}>
                  <i className={`arc-dot ${value}`} aria-hidden="true" />{lights[value]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <button className="button button-primary arc-launch" type="button" onClick={start} disabled={state === "loading"}>
            {state === "loading" ? "Chargement de la 3D…" : state === "error" ? "Réessayer la 3D" : "Activer la 3D"}
            <span aria-hidden="true">↗</span>
          </button>
        )}
        <p className="arc-status" role="status">
          {ready ? "Faites glisser le modèle ou utilisez les flèches." : state === "error" ? "La 3D est indisponible sur cet appareil. Le visuel reste consultable." : ""}
        </p>
      </div>
    </article>
  );
}
