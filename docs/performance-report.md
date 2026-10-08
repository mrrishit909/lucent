# Performance report

Hardware: Apple M3 Pro laptop, Chrome stable, **software WebGL (SwiftShader)**, 1280 x 800. Command: `node scripts/measure.mjs` after `npm run build` and `node scripts/serve.ts`.

| Measure | Value | Budget |
|---|---|---|
| Transfer (18 requests, uncompressed local server) | 650 KB | n/a |
| JS gzipped (all chunks) | 565 KB | 750 KB |
| prism GLB / lens GLB | 5.9 KB / 36.1 KB | 15 / 40 KB |
| Draw calls / triangles / geometries | 7 / 68 / 6 | 40 / 30,000 |
| LCP | 1.7 s | none set |
| CLS | 0 | 0.1 |
| Long-task total during load | 2.0 s | none set |
| Median / p95 frame time | 16.7 / 16.8 ms (60 fps, software) | none set |

The smallest scene and fastest LCP in the volume so far: a beam is two flat triangles, the lens/prism are single meshes, and there is no instanced crowd or layered shader column to pay for.

Degradation: frame loop pauses when the tab is hidden; `?gfx=off` and WebGL context loss swap to the poster; reduced motion removes the intro timeline and snaps the camera instead of lerping.
