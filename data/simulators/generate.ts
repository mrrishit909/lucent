// Synthetic LUCENT spectrum and lab log. Deterministic.
import { mkdirSync, writeFileSync } from "node:fs";
import type { Wavelength, LogEntry } from "../../packages/schemas/src/index.ts";

const wavelengths: Wavelength[] = [
  { id: "violet", name: "Violet", nm: 420, colorHex: "#7B61FF" },
  { id: "cyan", name: "Cyan", nm: 480, colorHex: "#00D9FF" },
  { id: "gold", name: "Gold", nm: 580, colorHex: "#FFC942" },
  { id: "red", name: "Red", nm: 650, colorHex: "#FF3855" },
];
const log: LogEntry[] = [
  { id: "log-1", stage: "reflection", text: "Beam strikes the glass surface; most light transmits, a fraction reflects." },
  { id: "log-2", stage: "refraction", text: "The beam bends on entering the denser medium, per Snell's law." },
  { id: "log-3", stage: "dispersion", text: "The prism separates the beam by wavelength; violet bends more than red." },
  { id: "log-4", stage: "diffraction", text: "A narrow slit spreads the beam into a fringe pattern." },
  { id: "log-5", stage: "polarization", text: "A polarizing filter attenuates the beam by Malus's law." },
  { id: "log-6", stage: "aberration", text: "Off-axis rays miss the ideal focus; the spot grows with aperture and field angle." },
];
mkdirSync(new URL("../generated", import.meta.url), { recursive: true });
const out = (n: string, v: unknown) => writeFileSync(new URL(`../generated/${n}.json`, import.meta.url), JSON.stringify(v));
out("wavelengths", wavelengths); out("log", log);
console.log(`LUCENT seeded: ${wavelengths.length} wavelengths, ${log.length} log entries`);
