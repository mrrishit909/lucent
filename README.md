# Lucent: What Breaks When You Put Real Optics Formulas On White?

An interactive optical systems and light design laboratory: six phenomena (reflection, refraction, dispersion, diffraction, polarization, aberration), each driven by a real textbook formula, with zero boxed panels and every measurement floating directly in negative space.

- Live demo: https://mrrishit909.github.io/projects/lucent/demo/
- Case study: https://mrrishit909.github.io/projects/lucent/

## What is real and what is not

Every number is a real (simplified) optics formula: Schlick's approximation, Snell's law, the single-slit diffraction equation and Malus's law, not invented curves. Not built: a literal ray tracer, render-target-based refraction, auth.

## What is in the repository

One repository with the whole pipeline.
- A scripted asset: `model/build.py` builds a glass prism and a lens, exports GLBs, renders a poster.
- A domain model: Schlick's Fresnel-reflectance approximation, Snell's law (with total-internal-reflection detection), a prism-dispersion spread, the single-slit diffraction fringe equation, Malus's law, and a simplified spherical-aberration spot size, all pure and unit-tested against known physical behavior (4% reflectance at normal incidence, full Malus transmission at 0 degrees, zero at 90).
- A browser runtime with no `.panel` component at all: every readout is absolutely positioned text over the canvas.
- An intro that enters a beam, disperses it through a prism, follows it through a lens to a focal point, and hands off through a light mask.
- Fallbacks: poster for no WebGL, static keyframes for reduced motion.

## Stack

- Blender 4.5 (Python, headless)
- glTF / GLB
- TypeScript
- Next.js 16 (static export)
- React Three Fiber / three.js
- Schlick/Snell/Malus optics formulas
- GSAP
- Node (http + ws)
- OpenAPI 3.1
- Playwright
- 14 unit/API tests, 18 e2e tests

## Run it

Needs Node 24.

```
npm ci
npm run seed        # writes the seeded synthetic data
npm run typecheck
npm test            # unit and API tests
npm run build       # static export of the web app
npm run e2e         # Playwright, needs a build
```

`npm run model` rebuilds the 3D assets with Blender 4.5 in the background; the script expects Blender at `~/Applications/Blender.app`.

`apps/api` serves the same data over HTTP and WebSocket for a future server deployment; the public demo is static and does not use it.

## Documents

- [`docs/architecture.md`](docs/architecture.md)
- [`docs/asset-contract.md`](docs/asset-contract.md)
- [`docs/performance-report.md`](docs/performance-report.md)
- [`docs/qa-report.md`](docs/qa-report.md)
