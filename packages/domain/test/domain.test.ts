import { describe, expect, it } from "vitest";
import { stageAt, reflectanceAt, refractionAngleDeg, dispersionSpreadDeg, fringeSpacingMm, malusTransmission, aberrationSpotSizeMm, mulberry32 } from "../src/index.ts";
import { validateWavelength, validateLogEntry, STAGES } from "@lucent/schemas";

describe("optics", () => {
  it("stageAt steps through the ladder in order and clamps", () => {
    expect(STAGES.map((_, i) => stageAt(i))).toEqual(STAGES);
    expect(stageAt(-1)).toBe("reflection"); expect(stageAt(99)).toBe("aberration");
  });
  it("reflectance is near 4% at normal incidence for glass and grows toward grazing angles", () => {
    expect(reflectanceAt(0)).toBeCloseTo(0.04, 2);
    expect(reflectanceAt(80)).toBeGreaterThan(reflectanceAt(0));
  });
  it("Snell's law bends light toward the normal entering a denser medium", () => {
    const r = refractionAngleDeg(45, 1, 1.5)!;
    expect(r).toBeLessThan(45);
  });
  it("returns null on total internal reflection (dense to rare, steep angle)", () => {
    expect(refractionAngleDeg(70, 1.5, 1)).toBeNull();
  });
  it("dispersion spread is positive for a real prism angle", () => expect(dispersionSpreadDeg(60)).toBeGreaterThan(0));
  it("fringe spacing grows with wavelength and distance, shrinks with slit width", () => {
    expect(fringeSpacingMm(650, 0.1, 2)).toBeGreaterThan(fringeSpacingMm(450, 0.1, 2));
    expect(fringeSpacingMm(550, 0.2, 2)).toBeLessThan(fringeSpacingMm(550, 0.1, 2));
  });
  it("Malus's law: full transmission aligned, zero at 90 degrees", () => {
    expect(malusTransmission(0)).toBeCloseTo(1); expect(malusTransmission(90)).toBeCloseTo(0, 5);
  });
  it("aberration spot size grows with aperture and field angle", () => {
    expect(aberrationSpotSizeMm(80, 200, 5)).toBeGreaterThan(aberrationSpotSizeMm(50, 200, 5));
    expect(aberrationSpotSizeMm(50, 200, 10)).toBeGreaterThan(aberrationSpotSizeMm(50, 200, 0));
  });
});
describe("schemas + rng", () => {
  it("validators reject bad records", () => {
    expect(validateWavelength({ id: "red", name: "Red", nm: 650, colorHex: "#FF3855" })).toBe(true);
    expect(validateWavelength({ id: "red", name: "Red", nm: -1, colorHex: "#FF3855" })).toBe(false);
    expect(validateLogEntry({ id: "l1", stage: "reflection", text: "note" })).toBe(true);
    expect(validateLogEntry({ id: "l1", stage: "nope", text: "note" })).toBe(false);
  });
  it("rng repeats per seed", () => { const a = mulberry32(5), b = mulberry32(5); expect([a(), a()]).toEqual([b(), b()]); });
});
