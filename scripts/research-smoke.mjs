import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || "chrome",
  args: ["--disable-gpu"],
});
try {
  const page = await browser.newPage(),
    errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  const url = (process.env.ATLAS_URL || "http://localhost:5196/") + "#research";
  const save = async (name) => {
    const promise = page.waitForEvent("download");
    await click(name);
    return readFile(await (await promise).path(), "utf8");
  };
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [820, 940],
    [1024, 720],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url);
    await page.locator(".candidate").first().waitFor();
    await page.waitForLoadState("networkidle");
    assert.equal(await page.locator(".rank-dot").count(), 10);
    assert(
      await page.locator(".rank-dot").evaluateAll((dots) =>
        dots.every((d) => {
          const b = d.getBoundingClientRect();
          return !!document
            .elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
            ?.closest(".leaflet-interactive");
        }),
      ),
      "Check map badge positions at " + width,
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (process.env.QA_IMAGES)
      await page.screenshot({
        path: "survey-" + width + ".png.local",
        type: "png",
      });
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await click("All gaps");
  assert((await page.locator(".candidate").count()) >= 100);
  await click("Shortlist");
  await page.locator(".candidate").first().click();
  await page.getByLabel("Investigation notes").fill("Check local coverage");
  await page.getByLabel("Review status").selectOption("Dismissed");
  assert(
    (await save("Download evidence package")).includes("Check local coverage"),
  );
  assert((await save("Export CSV")).includes("Dismissed"));
  await click("Search Crossref");
  await page
    .locator('.papers a[href^="https://doi.org/"]')
    .first()
    .waitFor({ timeout: 18000 });
  await page.reload();
  await page.getByLabel("Filter status").selectOption("Dismissed");
  assert.equal(await page.locator(".candidate").count(), 1);
  await page.locator(".candidate").first().click();
  await page.getByLabel("Review status").selectOption("Investigating");
  await click("Back to shortlist");
  await click("Report");
  assert((await save("Download report")).includes("Historical check"));
  await click("Shortlist");
  await page
    .locator(".survey-map .leaflet-interactive")
    .first()
    .click({ force: true });
  await page.getByLabel("Review status").waitFor({ timeout: 4000 });
  await page.route("**/surveys/data/observations.json", (r) => r.abort());
  await page.reload();
  await page.getByText(/Bundled snapshot/).waitFor();
  await click("Map");
  await page.getByText("Discovery leads").waitFor();
  assert.deepEqual(errors, []);
  console.log("Research smoke checks passed");
} finally {
  await browser.close();
}
