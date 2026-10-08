// LUCENT: shared types + runtime validators.
export const STAGES = ["reflection", "refraction", "dispersion", "diffraction", "polarization", "aberration"] as const;
export type Stage = (typeof STAGES)[number];
export type Wavelength = { id: string; name: string; nm: number; colorHex: string };
export type LogEntry = { id: string; stage: Stage; text: string };

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
export function validateWavelength(r: unknown): r is Wavelength {
  const o = r as Wavelength;
  return !!o && typeof o.id === "string" && isNum(o.nm) && o.nm > 0 && /^#[0-9a-fA-F]{6}$/.test(o.colorHex);
}
export function validateLogEntry(r: unknown): r is LogEntry {
  const o = r as LogEntry;
  return !!o && typeof o.id === "string" && STAGES.includes(o.stage) && typeof o.text === "string";
}
