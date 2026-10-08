"use client";
import { useEffect, useRef } from "react";
import { aberrationSpotSizeMm, dispersionSpreadDeg, fringeSpacingMm, malusTransmission, reflectanceAt, refractionAngleDeg, stageAt } from "@lucent/domain";
import type { Data } from "../data";
import { set, state, STAGES, stageIndex, useStore } from "../store";

const LABELS: Record<string, string> = { reflection: "Reflection", refraction: "Refraction", dispersion: "Dispersion", diffraction: "Diffraction", polarization: "Polarization", aberration: "Aberration" };
const go = (t: number) => set({ t, playing: false });

function Measurement() {
  const s = useStore(), stage = stageAt(s.t);
  let label = "", value = "";
  if (stage === "reflection") { label = "Reflectance"; value = `${(reflectanceAt(s.angle) * 100).toFixed(1)}%`; }
  else if (stage === "refraction") { const r = refractionAngleDeg(s.angle, 1, 1.5); label = "Refraction angle"; value = r === null ? "total internal reflection" : `${r.toFixed(1)}°`; }
  else if (stage === "dispersion") { label = "Spectral spread"; value = `${dispersionSpreadDeg(s.angle).toFixed(2)}°`; }
  else if (stage === "diffraction") { label = "Fringe spacing"; value = `${fringeSpacingMm(550, 0.1, 2).toFixed(1)} mm`; }
  else if (stage === "polarization") { label = "Transmission"; value = `${(malusTransmission(s.angle) * 100).toFixed(1)}%`; }
  else { label = "Spot size"; value = `${aberrationSpotSizeMm(50, 200, s.angle).toFixed(2)} mm`; }
  return (
    <div className="measurement" data-testid="measurement">
      <span className="m-label">{label}</span>
      <span className="m-value" data-testid="m-value">{value}</span>
    </div>
  );
}

export default function Panels({ data }: { data: Data }) {
  const s = useStore(), stage = STAGES[Math.round(s.t)], sel = data.log.find((l) => l.id === s.selLog);
  const lock = useRef(0);
  useEffect(() => {
    const onWheel = (e: WheelEvent) => { if ((e.target as Element).closest(".rail,.intro,.angle-ctl")) return; const n = performance.now(); if (n - lock.current < 700 || Math.abs(e.deltaY) < 20 || !state.introDone) return; lock.current = n; const i = stageIndex(STAGES[Math.round(state.t)]) + (e.deltaY > 0 ? 1 : -1); if (STAGES[i]) go(i); };
    addEventListener("wheel", onWheel, { passive: true }); return () => removeEventListener("wheel", onWheel);
  }, []);
  return (
    <div className="hud" data-testid="hud">
      <header className="top"><span className="brand">LUCENT</span><span className="gauge" data-testid="gauge">{LABELS[stage]}</span>
        <button className="btn ghost" aria-pressed={s.pauseMotion} onClick={() => set({ pauseMotion: !s.pauseMotion })} data-testid="pause-motion">{s.pauseMotion ? "Resume motion" : "Pause motion"}</button></header>
      <nav className="rail" aria-label="Optical phenomena">{STAGES.map((st, i) => <button key={st} className={st === stage ? "on" : ""} aria-current={st === stage ? "page" : undefined} onClick={() => go(i)} data-testid={`nav-${st}`}>{LABELS[st]}</button>)}</nav>
      <Measurement />
      <label className="angle-ctl"><span>Angle</span><input type="range" min={0} max={85} step={1} value={s.angle} onChange={(e) => set({ angle: Number(e.target.value) })} aria-valuetext={`${s.angle} degrees`} data-testid="angle-scrub" /><output>{s.angle}°</output></label>
      <div className="floating-log">{data.log.filter((l) => l.stage === stage).map((l) => <button key={l.id} className={`log-item ${l.id === s.selLog ? "on" : ""}`} onClick={() => set({ selLog: l.id })} data-testid={`log-${l.id}`}>{l.text}</button>)}
        {sel && <p className="log-detail" data-testid="log-detail">{sel.text}</p>}
      </div>
    </div>
  );
}
