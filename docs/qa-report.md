# QA report

Run on Apple M3 Pro, Chrome (stable), Playwright 1.63, WebGL through SwiftShader. Last full run: 18 e2e passed, 14 unit/API tests passed.

| Matrix row | Covered by | Result |
|---|---|---|
| Intro: first load, skip, reduced motion | demo walk, "reduced motion" test | pass |
| Input: click, keyboard | phenomena rail, "keyboard-only" nav test (waits for HUD first) | pass |
| Input: range (angle scrub) | "angle scrub changes the measurement", "out-of-range clamps natively" | pass |
| Input: empty/invalid | idempotent notes POST tested in `apps/api/test/api.test.ts`, `/v1/measurement` 400s on a non-numeric angle | pass |
| Beam/element actually re-renders, not just the readout | pixel-sample check | pass |
| Responsive | 375 px: measurement readout and rail stay readable in the no-panel layout | pass (one size) |
| Motion: reduced | static keyframe list, no GSAP timeline mounted | pass |
| Graphics: success | all WebGL e2e tests | pass |
| Graphics: failure | `?gfx=off` swaps to the poster with zero canvas elements | pass |
| Graphics: slow GPU | SwiftShader median frame 16.7 ms | pass as a bound |
| Visual regression | 6 phenomena against the poster fallback | pass |
| Performance | `tests/e2e/performance.spec.ts` | pass |

**A real visual bug found and fixed here**: the dispersion spectrum fan and the generic incident beam both used `THREE.AdditiveBlending`, copied from the volume's earlier (dark-background) blueprints without adjustment. On this blueprint's white background, additive blending saturates every beam to white regardless of its actual color, so the spectrum looked like five overlapping white lines instead of a visible rainbow fan. Fixed by switching to normal alpha blending and recoloring the generic beam from near-white to Prism Cyan. Worth a reminder for any future light-background blueprint: additive blending assumes a dark canvas.
