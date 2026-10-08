// LUCENT: real (simplified) optics formulas, deterministic. Educational approximations, not an instrument-grade simulation.
import { STAGES, type Stage } from "@lucent/schemas";

const deg = (r: number) => (r * 180) / Math.PI, rad = (d: number) => (d * Math.PI) / 180;
export function stageAt(t: number): Stage {
  return STAGES[Math.max(0, Math.min(STAGES.length - 1, Math.round(t)))];
}
export function stageProgress(t: number): number {
  return Math.max(0, Math.min(1, t - Math.floor(t)));
}
/** Fresnel reflectance via Schlick's approximation, n1->n2 at incidence angle (deg). */
export function reflectanceAt(incidenceDeg: number, n1 = 1.0, n2 = 1.5): number {
  const r0 = ((n1 - n2) / (n1 + n2)) ** 2, cosT = Math.cos(rad(incidenceDeg));
  return r0 + (1 - r0) * (1 - cosT) ** 5;
}
/** Snell's law: refraction angle (deg) for light entering a medium of index n2 from n1 at incidence angle (deg). Returns null on total internal reflection. */
export function refractionAngleDeg(incidenceDeg: number, n1: number, n2: number): number | null {
  const sinT = (n1 / n2) * Math.sin(rad(incidenceDeg));
  if (Math.abs(sinT) > 1) return null;
  return deg(Math.asin(sinT));
}
/** Angular spread (deg) between red (n=1.513) and violet (n=1.532) light through a prism of the given apex angle, via the refraction-angle difference at normal-ish incidence. */
export function dispersionSpreadDeg(prismApexDeg: number): number {
  const incidence = prismApexDeg / 2;
  const red = refractionAngleDeg(incidence, 1, 1.513), violet = refractionAngleDeg(incidence, 1, 1.532);
  if (red === null || violet === null) return 0;
  return Math.abs(violet - red);
}
/** Single-slit diffraction fringe spacing (mm) on a screen: spacing = wavelength * distance / slitWidth. */
export function fringeSpacingMm(wavelengthNm: number, slitWidthMm: number, screenDistanceM: number): number {
  const wavelengthMm = wavelengthNm * 1e-6;
  return (wavelengthMm * (screenDistanceM * 1000)) / slitWidthMm;
}
/** Malus's law: transmitted intensity fraction through a polarizer at angle (deg) to the incoming polarization. */
export function malusTransmission(angleDeg: number): number {
  return Math.cos(rad(angleDeg)) ** 2;
}
/** A simplified spherical-aberration spot size (mm): grows with aperture^3 / focalLength^2 and with field angle. */
export function aberrationSpotSizeMm(apertureMm: number, focalLengthMm: number, fieldAngleDeg: number): number {
  const spherical = (apertureMm ** 3) / (8 * focalLengthMm ** 2);
  const coma = 0.02 * apertureMm * fieldAngleDeg;
  return spherical + coma;
}
