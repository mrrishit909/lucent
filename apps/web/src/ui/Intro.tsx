"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { live, set, state, useStore } from "../store";

// Steps follow blueprint section 2: 0 pure white, 1 beam enters, 2 prism/spectrum, 3 follow blue through lens, 4 refract+focus, 5 cut to black, 6 point expands to interface.
export default function Intro({ onDone }: { onDone: () => void }) {
  const s = useStore();
  const [caption, setCaption] = useState(""), [fade, setFade] = useState(0);
  const mask = useRef<HTMLDivElement>(null), root = useRef<HTMLDivElement>(null), tl = useRef<gsap.core.Timeline | null>(null);

  const finish = (instant: boolean) => {
    tl.current?.kill(); document.documentElement.style.setProperty("--mask", "200%"); live.focus = 1;
    set({ introDone: true, introStep: 99, t: 0 });
    if (instant && root.current) root.current.style.display = "none";
    onDone();
  };

  useEffect(() => {
    if (s.reduced) return;
    gsap.ticker.lagSmoothing(0);
    const t = gsap.timeline({ defaults: { ease: "power1.inOut" }, onComplete: () => finish(false) });
    tl.current = t;
    const focus = { v: 0 }, clock = { v: 0 }, black = { v: 0 };
    t.call(() => { set({ introStep: 0 }); setCaption(""); }, [], 0)
      .call(() => { set({ introStep: 1, t: 0 }); setCaption("A single beam enters."); }, [], 1.4)
      .call(() => { set({ introStep: 2, t: 2 }); setCaption("It hits a prism and separates into spectrum."); }, [], 3.4)
      .call(() => { set({ introStep: 3, t: 1 }); setCaption("Follow the blue wavelength through a lens."); }, [], 6.2)
      .to(clock, { v: 1, duration: 0 }, 6.2)
      .call(() => { set({ introStep: 4 }); setCaption("The beam refracts and focuses."); }, [], 7.8)
      .to(focus, { v: 1, duration: 2.6, onUpdate: () => { live.focus = focus.v; } }, 7.8)
      .call(() => { set({ introStep: 5 }); setCaption(""); }, [], 10.4)
      .to(black, { v: 1, duration: 1, onUpdate: () => setFade(black.v) }, 10.4)
      .call(() => { set({ introStep: 6 }); }, [], 11.6)
      .to({ v: 0 }, { v: 160, duration: 1.8, ease: "power2.inOut", onUpdate: function () { document.documentElement.style.setProperty("--mask", `${this.targets()[0].v}%`); } }, 11.6);
    return () => { t.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.reduced]);

  if (s.introDone && !s.reduced) return null;
  if (s.reduced) {
    const frames = [["Beam", "A single beam enters and hits a prism, separating into spectrum."], ["Focus", "Following the blue wavelength through a lens as it refracts and focuses."], ["Laboratory", "At the focal point, a single point of light expands into the lab interface."]];
    return (
      <div className="intro intro-static" ref={root} role="dialog" aria-label="Opening story" data-testid="intro">
        <ol>{frames.map(([d, c], i) => <li key={i}><b>{d}</b> {c}</li>)}</ol>
        <button className="btn primary" onClick={() => finish(true)} data-testid="skip-intro">Enter the laboratory</button>
      </div>
    );
  }
  return (
    <div className="intro" ref={root} data-testid="intro" data-step={s.introStep}>
      <div className="intro-fade-black" style={{ opacity: fade }} aria-hidden />
      <p className="caption" role="status">{caption}</p>
      <button className="btn skip" onClick={() => { const t = tl.current; if (t && t.time() < 11.6) { live.focus = 1; setFade(1); t.seek(11.6); } else finish(false); }} data-testid="skip-intro" autoFocus>Skip intro</button>
      <div className="light-mask" ref={mask} aria-hidden />
    </div>
  );
}
