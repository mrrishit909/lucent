# LUCENT

Interactive optical systems and light design laboratory (blueprint 07, Advanced Engineering Build Book Vol. VIII). Light itself is the interface. The public site is static; the Blender asset is scripted.

- Build the asset: `npm run model` (needs Blender 4.5 at ~/Applications). Then `node scripts/copy-assets.ts`.
- Data: `npm run seed` (deterministic, synthetic). Tests: `npm test` (domain + API), `npm run e2e` after `npm run build`.
- Scroll moves light through reflection, refraction, dispersion, diffraction, polarization, aberration. No boxed panels: measurements float in negative space.
- Multi-agent is the DEVELOPMENT process (see .claude/agents); the product contains no agents.
- Everything in the UI is a synthetic optics model, grounded in real formulas. Do not present it as a measured instrument.
