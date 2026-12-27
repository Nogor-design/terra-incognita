import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch({
  args: ["--disable-gpu"],
  channel: process.env.CHROME_CHANNEL || "chrome",
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(12000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  for (const [width, height] of [
    [1586, 992],
    [390, 844],
    [1280, 720],
    [820, 880],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(process.env.ATLAS_URL || "http://localhost:5196/", {
      waitUntil: "networkidle",
    });
    assert.equal(await page.locator(".pin").count(), 12);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.QA_IMAGES)
      await page.screenshot({
        path: "qa-" + width + ".png.local",
        type: "png",
        timeout: 45000,
      });
    assert.deepEqual(
      await page.locator(".pin").evaluateAll((btns) =>
        btns
          .filter((b) => {
            const r = b.getBoundingClientRect();
            return (
              document
                .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
                ?.closest("button") !== b
            );
          })
          .map((b) => b.ariaLabel),
      ),
      [],
      "Covered marker at " + width,
    );
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.reload({ waitUntil: "networkidle" });
  await click("Open Rocky Mountain shrews");
  await page.getByText("Research question").waitFor();
  await click("Save Rocky Mountain shrews");
  await page.getByLabel("Research notes").fill("Compare archived records");
  await page.reload();
  await click("Saved");
  await page.getByText("1 lead", { exact: true }).waitFor();
  const download = page.waitForEvent("download");
  await click("Export CSV");
  assert.match(
    await readFile(await (await download).path(), "utf8"),
    /Compare archived records/,
  );
  await click("Unsave Rocky Mountain shrews");
  await click("Map");
  await click("Filters");
  await click("Mammals");
  await page.getByText(/Show results/).click();
  assert.equal(await page.locator(".pin").count(), 4);
  await page.getByLabel("Search leads").fill("Park Range");
  assert.equal(await page.locator(".pin").count(), 1);
  await click("Explore");
  await page.locator(".map").click({ position: { x: 300, y: 300 } });
  assert.equal(await page.getByText(/Center · 39.20/).count(), 0);
  await page.route("https://api.gbif.org/**", (r) =>
    r.fulfill({ json: { count: 80 } }),
  );
  await click("Compare GBIF records");
  await page.getByText("GBIF record coverage").waitFor();
  await click("East");
  assert.equal(await page.getByText("GBIF record coverage").count(), 0);
  await click("Methodology");
  await page.keyboard.press("Escape");
  assert.deepEqual(errors, []);
  console.log("Atlas smoke checks passed");
} finally {
  await browser.close();
}
