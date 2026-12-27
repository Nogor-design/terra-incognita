import test from "node:test";
import assert from "node:assert/strict";
import { rank, weights, urlFor, coverage, exportRows, scan } from "./model.js";
import { leads, sources } from "./catalog.js";
import snapshot from "./counts.json" with { type: "json" };
test("each lead has linked evidence, a valid snapshot and six editorial inputs", () => {
  assert.equal(new Set(leads.map((l) => l.id)).size, 12);
  assert.equal(
    weights.reduce((a, b) => a + b),
    100,
  );
  for (const l of leads) {
    assert(
      l.refs.length > 0 &&
        l.refs.every((k) => sources[k][1].startsWith("https://")),
    );
    assert.equal(l.ratings.length, 6);
    assert(l.ratings.every((v) => Number.isInteger(v) && v >= 0 && v <= 4));
    const d = snapshot[l.id];
    assert(d.total >= d.inner && d.inner >= 0);
    const r = rank(l, d);
    assert(r.score >= 0 && r.score <= 100);
  }
});
test("thin ring does not earn points and dense centers never lose points", () => {
  assert.equal(coverage({ inner: 0, total: 39 }).gap, null);
  assert.equal(coverage({ inner: 0, total: 40 }).gap, 1);
  assert.equal(coverage({ inner: 5, total: 85 }).gap, 0.5);
  assert.equal(coverage({ inner: 20, total: 100 }).gap, 0);
});
test("scoring is bounded and labels use rounded totals", () => {
  for (const [ratings, total, score, priority] of [
    [0, 0, 0, "Lower"],
    [2, 0, 43, "Medium"],
    [4, 80, 100, "High"],
  ]) {
    const r = rank({ ratings: Array(6).fill(ratings) }, { inner: 0, total });
    assert.deepEqual([r.score, r.priority], [score, priority]);
  }
});
test("GBIF query uses correct axes, taxon and fixed time window", () => {
  const params = new URL(urlFor(leads[0], 0.5)).searchParams;
  assert.equal(params.get("decimalLatitude"), "37.350,37.850");
  assert.equal(params.get("decimalLongitude"), "-107.750,-107.250");
  assert.equal(params.get("taxonKey"), "2435935");
  assert.equal(params.get("year"), "2010,2025");
});
test("invalid upstream counts are rejected", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ count: -1 }),
  );
  const request = () => scan(leads[0], new AbortController().signal);
  await assert.rejects(request, /Invalid count/);
  mock.mock.mockImplementationOnce(async () => Response.json({ count: 90 }), 2);
  mock.mock.mockImplementationOnce(async () => Response.json({ count: 80 }), 3);
  await assert.rejects(request, /inconsistent/);
});
test("CSV preserves quotes and protects formula-like notes", () => {
  const csv = exportRows([leads[0]], {
    "CO-01": { saved: true, notes: ' =sum("abc",3)' },
  });
  assert(csv.includes("' =sum(" + '""abc""' + ",3)"));
  assert(csv.includes('"-107.5"'));
});
