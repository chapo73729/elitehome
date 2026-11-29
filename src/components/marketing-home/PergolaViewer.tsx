"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { type PergolaConfig, summarizePergola } from "@/lib/pergola";
import type { createPergolaScene, PergolaView } from "./pergola-scene";

const views: Record<PergolaView, string> = { perspective: "Perspective", frontal: "Façade", dessus: "Dessus" };
type Scene = ReturnType<typeof createPergolaScene>;

export function PergolaViewer({ config }: { config: PergolaConfig }) {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<Scene | null>(null);
  const drag = useRef<number | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [view, setView] = useState<PergolaView>("perspective");
  const [opening, setOpening] = useState(32);
  const { dimensions } = summarizePergola(config);

  useEffect(() => {
    if (!panel.current || !canvas.current) return;
    const stage = panel.current;
    const surface = canvas.current;
    let active = true;
    const onLoss = () => setState("error");
    surface.addEventListener("webglcontextlost", onLoss);
    import("./pergola-scene").then(({ createPergolaScene }) => {
      if (!active) return;
      scene.current = createPergolaScene(surface, stage);
      setState("ready");
    }).catch(() => { if (active) setState("error"); });
    return () => {
      active = false;
      surface.removeEventListener("webglcontextlost", onLoss);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (state === "ready") scene.current?.build(config);
  }, [state, config]);

  useEffect(() => {
    if (state === "ready") scene.current?.open(opening);
  }, [state, opening]);

  function changeView(next: PergolaView) {
    setView(next);
    scene.current?.setView(next);
  }

  function rotate(delta: number) {
    setView("perspective");
    scene.current?.rotate(delta);
  }

  function dragTo(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current === null || !event.isPrimary) return;
    rotate((drag.current - event.clientX) * .011);
    drag.current = event.clientX;
  }

  return (
    <div className="terrace-viewer">
      <div className="terrace-stage" ref={panel}>
        <div className="terrace-stage-poster" hidden={state === "ready"}>
          <Image src="/images/marketing-home/terrasse.webp" alt="Pergola Traverse en aluminium graphite sur une terrasse" fill sizes="(max-width: 820px) 100vw, 70vw" priority />
        </div>
        <canvas ref={canvas} hidden={state !== "ready"} tabIndex={0}
          aria-label="Pergola en 3D. Utilisez les flèches gauche et droite pour la tourner."
          onPointerDown={event => {
            if (!event.isPrimary || event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = event.clientX;
          }}
          onPointerMove={dragTo}
          onLostPointerCapture={() => { drag.current = null; }}
          onKeyDown={event => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            rotate(event.key === "ArrowLeft" ? -.24 : .24);
          }} />
        <div className="terrace-stage-label" aria-label="Dimensions configurées">{dimensions}</div>
        {state === "ready" && (
          <div className="terrace-stage-orbit" role="group" aria-label="Rotation">
            <button type="button" onClick={() => rotate(-.24)} aria-label="Tourner vers la gauche">←</button>
            <button type="button" onClick={() => rotate(.24)} aria-label="Tourner vers la droite">→</button>
          </div>
        )}
        {state !== "ready" && <p className="terrace-stage-state" role="status">
          {state === "loading" ? "Chargement de la vue 3D…" : "Aperçu photo · Les options restent disponibles."}
        </p>}
      </div>
      {state === "ready" && (
        <div className="terrace-view-tools">
          <div className="terrace-views" role="group" aria-label="Angle de vue">
            {(Object.keys(views) as PergolaView[]).map(mode => (
              <button key={mode} type="button" aria-pressed={mode === view} onClick={() => changeView(mode)}>{views[mode]}</button>
            ))}
          </div>
          <label className="terrace-roof">Ouverture des lames <output aria-hidden="true">{opening}°</output>
            <input type="range" min={0} max={82} value={opening} aria-label="Ouverture des lames" aria-valuetext={`${opening} degrés`} onChange={event => setOpening(Number(event.target.value))} />
          </label>
        </div>
      )}
    </div>
  );
}
