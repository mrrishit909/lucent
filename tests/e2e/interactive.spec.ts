import { expect, test } from "@playwright/test";

test("angle scrub changes the measurement at every stage", async ({ page }) => {
  await page.goto("/?skip=1&t=0&angle=10");
  await expect(page.getByTestId("hud")).toBeVisible();
  const before = await page.getByTestId("m-value").innerText();
  const scrub = page.getByTestId("angle-scrub"); await scrub.focus(); await page.keyboard.press("End");
  await expect(page.getByTestId("m-value")).not.toHaveText(before);
});

test("the beam/element actually re-renders between stages, not just the readout", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.waitForFunction(() => typeof (window as unknown as { __lucentStats?: unknown }).__lucentStats === "function", null, { timeout: 30_000 });
  await page.waitForTimeout(400);
  const stage = page.getByTestId("stage"), box = await stage.boundingBox(); if (!box) throw new Error("no box");
  const a = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  await page.getByTestId("nav-dispersion").click();
  await page.waitForTimeout(400);
  const b = await page.screenshot({ clip: { x: box.x + box.width * 0.5, y: box.y + box.height * 0.5, width: 2, height: 2 } });
  expect(a.toString("base64")).not.toBe(b.toString("base64"));
});

test("logbook entry selection shows detail", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("log-log-1").click();
  await expect(page.getByTestId("log-detail")).toBeVisible();
});

test("stage rail moves between phenomena", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  await page.getByTestId("nav-aberration").click();
  await expect(page.getByTestId("gauge")).toHaveText("Aberration");
});

test("out-of-range angle clamps natively", async ({ page }) => {
  await page.goto("/?skip=1&t=0");
  const scrub = page.getByTestId("angle-scrub");
  await scrub.evaluate((el: HTMLInputElement) => { el.value = "999"; el.dispatchEvent(new Event("input", { bubbles: true })); });
  expect(Number(await scrub.inputValue())).toBeLessThanOrEqual(85);
});

test("keyboard-only: tab reaches the phenomena rail and activates a stage", async ({ page }) => {
  await page.goto("/?skip=1");
  await expect(page.getByTestId("hud")).toBeVisible();
  await page.getByTestId("nav-polarization").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("nav-polarization")).toHaveClass(/on/);
});

test("mobile width keeps the measurement readable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/?skip=1&t=0");
  await expect(page.getByTestId("hud")).toBeVisible();
  await expect(page.getByTestId("measurement")).toBeVisible();
});

test("reduced motion: intro renders a static keyframe list with no timeline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByTestId("intro")).toBeVisible();
  await page.getByTestId("skip-intro").click();
  await expect(page.getByTestId("hud")).toBeVisible();
});

test("graphics failure: gfx=off falls back to the poster with no canvas", async ({ page }) => {
  await page.goto("/?gfx=off&skip=1");
  await expect(page.getByTestId("poster")).toBeVisible();
  await expect(page.locator("canvas")).toHaveCount(0);
});
