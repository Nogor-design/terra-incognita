import { writeFile } from "node:fs/promises";
import { analyze, groups, evidence } from "../src/research.js";
import { gridUrl, dates } from "../src/grid.js";
import obs from "../data/observations.json" with { type: "json" };
import habitat from "../data/habitat.json" with { type: "json" };
const run = analyze(obs, habitat);
const lead = run.rows.find((r) => r.id === "C10-1458");
if (!lead)
  throw Error(
    "C10 no longer meets criteria. Keep the earlier analysis as historical evidence.",
  );
let md =
  evidence(run, lead) +
  "\n## Publisher sensitivity check · " +
  new Date().toISOString().slice(0, 10) +
  "\n\nRepeat the comparison using the same original peer set and only records from each major dataset. The order panel and study dates remain fixed. The two subsets also contribute to the primary comparison, so this is a sensitivity check, not independent replication.\n";
for (const [dataset, title, doi] of [
  [
    "50c9509d-22c7-4a22-a47d-8c48425ef4a7",
    "iNaturalist Research-grade Observations",
    "10.15468/ab3s5x",
  ],
  [
    "323b0e80-5e4b-4cc4-936a-d93fc8cae9bc",
    "C.P. Gillette Museum of Arthropod Diversity",
    "10.15468/k0aett",
  ],
]) {
  md +=
    "\n### [" +
    title +
    "](https://doi.org/" +
    doi +
    ")\n\n| Cell | Orthoptera | Records across 17 orders | Share |\n|---|---:|---:|---:|\n";
  const counts = [];
  for (const { cell } of [lead, ...lead.neighbors]) {
    const url =
      gridUrl(
        run.grid.find((c) => c.cell === cell),
        dates[1],
      ) +
      "&datasetKey=" +
      dataset;
    const response = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw Error("GBIF unavailable");
    const raw = await response.json();
    const records = Object.fromEntries(
      raw.facets[0].counts.map((x) => [x.name, x.count]),
    );
    const n = records[lead.key] || 0,
      total = groups.reduce((t, g) => t + (records[g.key] || 0), 0);
    counts.push({ n, total });
    md +=
      "| [" +
      cell +
      "](" +
      url +
      ") | " +
      n +
      " | " +
      total +
      " | " +
      (total ? ((100 * n) / total).toFixed(2) + "%" : "n/a") +
      " |\n";
  }
  const [target, ...peers] = counts;
  if (counts.every((x) => x.total >= 40)) {
    const med = peers.map((p) => p.n / p.total).sort((a, b) => a - b)[2];
    const prediction = med * target.total;
    md +=
      "\nThe peer median implies " +
      prediction.toFixed(1) +
      " records against " +
      target.n +
      " observed. The shortfall " +
      (target.n <= prediction * 0.75
        ? "persists at the 25% threshold."
        : "does not meet the 25% threshold.") +
      "\n";
  } else
    md +=
      "\nAt least one cell has fewer than 40 panel records. Treat this subset as descriptive only.\n";
}
md +=
  "\n## Disposition\n\nKeep this as a survey design question. Compare grassland cover and urban development, then restrict peers to similar land use and the same months. Ask collection managers whether survey effort differed between cells. Do not infer an unknown species from a count shortfall.\n";
await writeFile("reports/high-plains.md", md);
console.log(md.slice(-1320));
