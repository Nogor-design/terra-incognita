import { cells, dates, gridUrl } from "../src/grid.js";
import { writeFile, rename, readFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
const stamp = new Date().toISOString().slice(0, 10);
const target = "data/observations.json";
let cache = {};
const partial = "ingestion-" + stamp + ".local";
if (process.argv.includes("--resume"))
  cache = JSON.parse(await readFile(partial));
async function read(cell, year) {
  const url = gridUrl(cell, year);
  for (let retry = 0; retry < 5; retry++) {
    try {
      const r = await fetch(url, {
        signal: AbortSignal.timeout(30000),
        headers: {
          "User-Agent":
            "TerraIncognita/0.2 (https://github.com/Nogor-design/terra-incognita)",
        },
      });
      if (!r.ok) throw Error("GBIF " + r.status);
      const { count, facets } = await r.json();
      const items = facets.find((f) => f.field === "ORDER_KEY").counts;
      if (
        !Number.isSafeInteger(count) ||
        count < 0 ||
        items.length >= 500 ||
        items.some((t) => !Number.isSafeInteger(t.count) || t.count < 0)
      )
        throw Error("Invalid or truncated facet " + items.length);
      return {
        total: count,
        orders: Object.fromEntries(items.map((x) => [x.name, x.count])),
      };
    } catch (e) {
      console.error(cell.cell, year, e.message);
      if (retry === 4) throw e;
      await sleep(2000 * 2 ** retry);
    }
  }
}
const pending = cells.flatMap((c) => dates.map((y) => [c, y]));
async function worker() {
  while (pending.length) {
    const [c, y] = pending.shift(),
      id = c.cell + "-" + y;
    if (cache[id]) continue;
    cache[id] = await read(c, y);
    if (Object.keys(cache).length % 8 === 0) {
      console.log(Object.keys(cache).length, "queries");
      await writeFile(partial, JSON.stringify(cache));
    }
    await sleep(350);
  }
}
await Promise.all([worker(), worker()]);
const results = cells.map((c) => ({
  ...c,
  periods: dates.map((d) => cache[c.cell + "-" + d]),
}));
await writeFile(
  target + ".local",
  JSON.stringify({ stamp, dates, results }) + "\n",
);
await rename(target + ".local", target);
