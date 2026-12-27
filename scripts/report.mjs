import { writeFile } from "node:fs/promises";
import { analyze, evidence } from "../src/research.js";
import { summary } from "../src/summary.js";
import observations from "../data/observations.json" with { type: "json" };
import habitat from "../data/habitat.json" with { type: "json" };
const run = analyze(observations, habitat);
await writeFile("reports/weekly.md", summary(run));
await writeFile(
  "reports/evidence.md",
  evidence(run, run.rows.find((r) => r.id === run.short[0]) || run.rows[0]),
);
console.log(
  run.stamp,
  run.rows.length,
  "gaps,",
  run.short.length,
  "shortlisted",
  run.test,
);
