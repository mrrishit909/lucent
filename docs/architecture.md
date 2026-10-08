# Architecture

```
model/build.py ──Blender──> source.blend + exports/{prism,lens}.glb + renders/poster.png
model/validate.py ─fresh-scene re-import─> exports/validation.json
data/simulators/generate.ts ──> data/generated/{wavelengths,log}.json (seeded, synthetic)
        │                              │
scripts/copy-assets.ts ──────────> apps/web/public/{data,models,posters}
                                       │
apps/web (Next.js 16 static export) ───┘      apps/api (node:http + ws) serves the same JSON on the book's /v1 contract
   App ─ store (external, useSyncExternalStore) ─ Panels (all DOM, no boxed panels) + Scene (R3F canvas) + Intro (GSAP)
packages/domain: optics (Fresnel/Schlick reflectance, Snell's law, prism dispersion, single-slit diffraction, Malus's law, a simplified spherical-aberration spot size) - pure, tested, real formulas
packages/schemas: shared types + runtime validators
```

**Every number is a real (simplified) optics formula**, not a fabricated figure: Schlick's approximation for reflectance, Snell's law for refraction (including total-internal-reflection detection), the single-slit diffraction fringe-spacing equation, and Malus's law for polarization transmission are textbook formulas, not invented curves. The one place the UI exaggerates anything is the dispersion fan's *rendered angle* (see `docs/asset-contract.md`), and the exaggeration is documented and never leaks into the reported number.

**No boxed panels.** Per the book's explicit brief, every readout floats directly over the negative-space canvas (`position: absolute`, no background, no border) instead of sitting in a bordered panel, which is why this blueprint's CSS has no `.panel` class at all, unlike every other blueprint in the volume.

**Light background.** This is the only blueprint in the volume with a light (Optical White) canvas background rather than near-black; beam materials use normal alpha blending rather than the additive blending the other blueprints use, since additive blending onto a white background washes every color out to white (a bug found and fixed during this build, see git history).

**WebGPU.** Ships WebGL2, same reasoning as the rest of the volume; the book's "custom ray tracing approximation" is implemented here as closed-form optics math plus simple geometry, not a literal ray tracer.

**Budgets** (asserted in `tests/e2e/performance.spec.ts`): prism GLB < 15 KB, lens GLB < 40 KB, gzipped JS < 750 KB, draw calls < 40, triangles < 30,000.

**Not built.** A literal ray-tracing renderer, render-target-based refraction (the beams are flat emissive planes, not refracted through the glass materials), SVG/Canvas measurement overlays (DOM text floats instead), auth.
