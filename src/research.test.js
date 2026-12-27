import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze,
  match,
  generate,
  prepare,
  groups,
  shortlist,
  evidence,
  backtest,
} from "./research.js";
import { gridUrl, cells, dates } from "./grid.js";
import obs from "../data/observations.json" with { type: "json" };
import habitat from "../data/habitat.json" with { type: "json" };
import { summary } from "./summary.js";
const run = analyze(obs, habitat);
test("grid spans Colorado with non-overlapping queries", () => {
  assert.equal(new Set(cells.map((c) => c.cell)).size, 112);
  assert.equal(groups.length, 17);
  assert.equal(
    new URL(gridUrl(cells[0], dates[1])).searchParams.get("decimalLongitude"),
    "-109.050000,-108.550001",
  );
  assert.equal(cells.at(-1).cell, "H14");
});
test("invalid feeds fail closed", () => {
  assert.throws(() =>
    prepare({ ...obs, results: obs.results.slice(1) }, habitat),
  );
  const bad = structuredClone(obs);
  bad.results[0].periods[1].orders["803"] = -1;
  assert.throws(() => prepare(bad, habitat));
});
test("matching excludes the target and other habitats", () => {
  const a = run.grid[0];
  assert.equal(match(a, a), Infinity);
  assert.equal(match(a, { ...a, cell: "Z", region: "Other" }), Infinity);
  assert.equal(match(a, { ...a, cell: "Z", elevation: a.elevation + 600 }), 1);
});
test("all emitted candidates satisfy evidence rules", () => {
  for (const r of run.rows) {
    assert(
      r.gap >= 0.25 &&
        r.expected >= 5 &&
        r.support >= 3 &&
        r.score >= 0 &&
        r.score <= 100,
    );
    assert(
      r.neighbors.every(
        (n) =>
          n.cell !== r.cell &&
          n.d <= 1 &&
          n.effort >= r.effort / 4 &&
          n.effort <= r.effort * 4,
      ),
    );
    assert.equal(r.score, Math.round(r.points.reduce((a, b) => a + b)));
  }
});
test("insufficient data never pads the shortlist", () => {
  assert.deepEqual(shortlist([]), []);
  const selected = run.rows.filter((r) => run.short.includes(r.id));
  assert(selected.length <= 10);
  assert.equal(new Set(selected.map((r) => r.cell)).size, selected.length);
  assert(
    selected.every(
      (r) =>
        selected.filter((p) => p.key === r.key).length <= 2 && r.support >= 4,
    ),
  );
});
test("no later counts in earlier scores", () => {
  const changed = structuredClone(run.grid);
  for (const cell of changed) cell.periods[1] = { balanced: false };
  assert.deepEqual(generate(changed, 0), generate(run.grid, 0));
  assert.equal(backtest(changed).pool, 0);
  assert(run.test.ranked <= run.test.k && run.test.k <= run.test.pool);
});
test("evidence contains auditable inputs and reports include actual scores", () => {
  const r = run.rows[0],
    md = evidence(run, r, { notes: "Note for reviewer" });
  assert(
    md.includes(r.id) &&
      md.includes("Note for reviewer") &&
      md.includes("api.gbif.org"),
  );
  assert(summary(run).includes(run.stamp));
});
