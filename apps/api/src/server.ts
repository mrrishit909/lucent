// LUCENT API: the book's section 7 contract over the generated dataset. Plain node:http + ws, no framework.
import { createServer, type IncomingMessage, type ServerResponse, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { WebSocketServer } from "ws";
import { aberrationSpotSizeMm, dispersionSpreadDeg, fringeSpacingMm, malusTransmission, reflectanceAt, refractionAngleDeg, stageAt } from "../../../packages/domain/src/index.ts";
import type { Wavelength, LogEntry } from "../../../packages/schemas/src/index.ts";

const load = <T,>(n: string) => JSON.parse(readFileSync(new URL(`../../../data/generated/${n}.json`, import.meta.url), "utf8")) as T;
export const openapi = {
  openapi: "3.1.0", info: { title: "LUCENT API", version: "1.0.0", description: "Synthetic optics-lab demo data, real (simplified) formulas." },
  paths: {
    "/v1/wavelengths": { get: { summary: "Visible spectrum swatches" } },
    "/v1/measurement": { get: { summary: "The active stage's measurement at ?t=&angle=" } },
    "/v1/log": { get: { summary: "Lab log" } }, "/v1/log/{id}/notes": { post: { summary: "Add a note; requires Idempotency-Key" } },
    "/v1/beam/live": { get: { summary: "WebSocket: replays the six-stage sequence (query speed=1..60)" } },
  },
};

export function build(opts: { port?: number } = {}) {
  const wavelengths = load<Wavelength[]>("wavelengths"), log = load<LogEntry[]>("log");
  const notes = new Map<string, { id: string; logId: string; text: string }>();
  const send = (res: ServerResponse, code: number, body: unknown) => { res.writeHead(code, { "content-type": "application/json", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type,idempotency-key" }); res.end(JSON.stringify(body)); };
  const err = (res: ServerResponse, code: number, message: string) => send(res, code, { error: message });
  async function body(req: IncomingMessage) { let s = ""; for await (const c of req) { s += c; if (s.length > 10_000) throw new RangeError("body too large"); } return s ? JSON.parse(s) : {}; }

  function measurementAt(t: number, angle: number) {
    const stage = stageAt(t);
    if (stage === "reflection") return { stage, reflectancePct: reflectanceAt(angle) * 100 };
    if (stage === "refraction") return { stage, refractionDeg: refractionAngleDeg(angle, 1, 1.5) };
    if (stage === "dispersion") return { stage, spreadDeg: dispersionSpreadDeg(angle) };
    if (stage === "diffraction") return { stage, fringeSpacingMm: fringeSpacingMm(550, 0.1, angle / 10 || 2) };
    if (stage === "polarization") return { stage, transmissionPct: malusTransmission(angle) * 100 };
    return { stage, spotSizeMm: aberrationSpotSizeMm(50, 200, angle) };
  }

  const server: Server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url ?? "/", "http://x"), p = u.pathname.replace(/\/+$/, "") || "/", m = req.method ?? "GET";
      if (m === "OPTIONS") return send(res, 204, {});
      if (p === "/openapi.json") return send(res, 200, openapi);
      if (p === "/healthz") return send(res, 200, { ok: true });
      if (p === "/v1/wavelengths" && m === "GET") return send(res, 200, wavelengths);
      if (p === "/v1/log" && m === "GET") return send(res, 200, log);
      if (p === "/v1/measurement" && m === "GET") {
        const t = Number(u.searchParams.get("t") ?? 0), angle = Number(u.searchParams.get("angle") ?? 30);
        if (!Number.isFinite(t) || !Number.isFinite(angle)) return err(res, 400, "t and angle must be numbers");
        return send(res, 200, measurementAt(t, angle));
      }
      let g: RegExpMatchArray | null;
      if ((g = p.match(/^\/v1\/log\/([\w-]+)\/notes$/)) && m === "POST") {
        const key = req.headers["idempotency-key"]; if (typeof key !== "string" || !key) return err(res, 400, "Idempotency-Key header required");
        if (!log.some((l) => l.id === g![1])) return err(res, 404, "no such log entry");
        const b = await body(req); if (typeof b.text !== "string" || !b.text.trim() || b.text.length > 500) return err(res, 422, "text must be 1..500 characters");
        const prior = notes.get(key); if (prior) return send(res, 200, prior);
        const note = { id: `note-${notes.size + 1}`, logId: g[1], text: b.text.trim() }; notes.set(key, note);
        return send(res, 201, note);
      }
      return err(res, 404, "not found");
    } catch (e) { return err(res, e instanceof SyntaxError || e instanceof RangeError ? 400 : 500, e instanceof Error ? e.message : "error"); }
  });

  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (req, socket, head) => {
    const u = new URL(req.url ?? "/", "http://x");
    if (u.pathname !== "/v1/beam/live") { socket.destroy(); return; }
    const speed = Math.min(60, Math.max(1, Number(u.searchParams.get("speed") ?? 4)));
    wss.handleUpgrade(req, socket, head, (ws) => {
      let t = 0;
      const tick = setInterval(() => { if (t > 5) { ws.send(JSON.stringify({ done: true })); ws.close(); return; } ws.send(JSON.stringify({ t, ...measurementAt(t, 30) })); t += 0.1; }, Math.max(16, 1000 / speed));
      ws.on("close", () => clearInterval(tick));
    });
  });
  return { server, listen: (port = opts.port ?? 8790) => new Promise<number>((r) => server.listen(port, () => r((server.address() as { port: number }).port))), close: () => { wss.close(); return new Promise<void>((r) => { server.closeAllConnections(); server.close(() => r()); }); } };
}
if (import.meta.url === `file://${process.argv[1]}`) build().listen().then((p) => console.log(`LUCENT API on :${p}`));
