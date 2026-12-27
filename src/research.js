import { cells, dates, gridUrl } from "./grid.js";
export const groups = [
  [803, "Soricomorpha", "Shrews & moles", 0],
  [1459, "Rodentia", "Rodents", 0],
  [734, "Chiroptera", "Bats", 6],
  [1470, "Coleoptera", "Beetles", 8],
  [797, "Lepidoptera", "Moths & butterflies", 7],
  [1457, "Hymenoptera", "Bees, wasps & ants", 2],
  [789, "Odonata", "Dragonflies & damselflies", null],
  [1003, "Trichoptera", "Caddisflies", null],
  [787, "Plecoptera", "Stoneflies", null],
  [1496, "Araneae", "Spiders", null],
  [952, "Anura", "Frogs & toads", 5],
  [1499, "Agaricales", "Gilled fungi & relatives", 1],
  [1458, "Orthoptera", "Grasshoppers & crickets", null],
  [809, "Hemiptera", "True bugs & relatives", null],
  [811, "Diptera", "Flies", null],
  [953, "Caudata", "Salamanders", null],
  [1225, "Ephemeroptera", "Mayflies", null],
].map(([key, taxon, title, icon]) => ({ key, taxon, title, icon }));
export const version = "0.2.0";
export function prepare(snapshot, habitat) {
  if (
    snapshot.results.length !== cells.length ||
    String(snapshot.dates) !== String(dates)
  )
    throw Error("Unexpected survey frame");
  return cells.map((c, i) => {
    const row = snapshot.results[i],
      h = habitat[c.cell];
    if (
      row.cell !== c.cell ||
      row.lat !== c.lat ||
      row.lng !== c.lng ||
      row.periods.length !== 2 ||
      !h?.region
    )
      throw Error("Grid mismatch");
    return {
      ...c,
      ...h,
      periods: row.periods.map((p) => {
        const orders = Object.fromEntries(
          groups.map(({ key }) => [key, p.orders[key] ?? 0]),
        );
        const effort = Object.values(orders).reduce((a, b) => a + b, 0);
        if (
          !Number.isSafeInteger(p.total) ||
          p.total < effort ||
          Object.values(orders).some((v) => !Number.isSafeInteger(v) || v < 0)
        )
          throw Error("Invalid counts");
        return {
          effort,
          orders,
          balanced:
            effort >= 40 && Math.max(...Object.values(orders)) <= 0.6 * effort,
        };
      }),
    };
  });
}
function median(a) {
  const sorted = [...a].sort((x, y) => x - y);
  return (
    (sorted[Math.floor((a.length - 1) / 2)] +
      sorted[Math.floor(a.length / 2)]) /
    2
  );
}
export function match(a, b) {
  if (a.cell === b.cell || a.region !== b.region) return Infinity;
  return Math.hypot(
    (a.elevation - b.elevation) / 600,
    (a.relief - b.relief) / 550,
  );
}
export function generate(grid, period) {
  const rows = [];
  for (const c of grid) {
    const now = c.periods[period];
    if (!now.balanced) continue;
    const peers = grid
      .map((p) => ({ p, d: match(c, p) }))
      .filter(
        ({ p, d }) =>
          d <= 1 &&
          p.periods[period].balanced &&
          p.periods[period].effort >= now.effort / 4 &&
          p.periods[period].effort <= now.effort * 4,
      )
      .sort((a, b) => a.d - b.d)
      .slice(0, 5);
    if (peers.length < 3) continue;
    for (const group of groups) {
      const { key } = group,
        observed = now.orders[key];
      const neighbors = peers.map(({ p, d }) => ({
        cell: p.cell,
        d,
        observed: p.periods[period].orders[key],
        effort: p.periods[period].effort,
      }));
      const support = neighbors.filter((x) => x.observed > 0).length;
      if (support < 3) continue;
      const expected =
        now.effort * median(neighbors.map((n) => n.observed / n.effort));
      const gap = 1 - observed / expected;
      if (expected < 5 || gap < 0.25) continue;
      const similarity = 1 - median(neighbors.map((n) => n.d));
      const points = [
        45 * gap,
        (20 * support) / 5,
        20 * similarity,
        15 * Math.min(1, Math.log10(expected) / 2),
      ];
      const score = Math.round(points.reduce((a, b) => a + b));
      rows.push({
        ...group,
        cell: c.cell,
        id: c.cell + "-" + key,
        observed,
        expected,
        effort: now.effort,
        gap,
        support,
        neighbors,
        similarity,
        points,
        score,
      });
    }
  }
  return rows.sort(
    (a, b) =>
      b.score - a.score ||
      b.expected - a.expected ||
      a.id.localeCompare(b.id, "en"),
  );
}
export function shortlist(rows) {
  const used = new Set(),
    tally = {},
    chosen = [];
  for (const r of rows) {
    if (
      used.has(r.cell) ||
      (tally[r.key] || 0) >= 2 ||
      r.support < 4 ||
      r.similarity < 0.5 ||
      r.expected < 10
    )
      continue;
    used.add(r.cell);
    tally[r.key] = (tally[r.key] || 0) + 1;
    chosen.push(r.id);
    if (chosen.length === 10) break;
  }
  return chosen;
}
export function backtest(grid) {
  const past = generate(grid, 0);
  const byCell = new Map(grid.map((c) => [c.cell, c]));
  // A prospective-style record recovery target, never a species-discovery label.
  const supported = past.filter((r) => byCell.get(r.cell).periods[1].balanced);
  const recovered = (r) => {
    const later = byCell.get(r.cell).periods[1];
    return (
      later.orders[r.key] >= 3 &&
      later.orders[r.key] / later.effort >= (0.75 * r.expected) / r.effort
    );
  };
  const k = Math.min(20, supported.length);
  const hits = (rows) => rows.slice(0, k).filter(recovered).length;
  return {
    pool: supported.length,
    k,
    ranked: hits(supported),
    gap: hits(
      [...supported].sort(
        (a, b) => b.gap - a.gap || a.id.localeCompare(b.id, "en"),
      ),
    ),
    sparse: hits(
      [...supported].sort(
        (a, b) => a.observed - b.observed || a.id.localeCompare(b.id, "en"),
      ),
    ),
    random: supported.length
      ? (k * supported.filter(recovered).length) / supported.length
      : 0,
  };
}
export function analyze(snapshot, habitat) {
  const grid = prepare(snapshot, habitat),
    rows = generate(grid, 1);
  if (!rows.length) throw Error("No usable comparisons");
  return {
    version,
    stamp: snapshot.stamp,
    grid,
    rows,
    short: shortlist(rows),
    test: backtest(grid),
  };
}
export function evidence(run, r, review = {}) {
  const cell = run.grid.find((c) => c.cell === r.cell);
  const link = (c) =>
    gridUrl(
      run.grid.find((x) => x.cell === c),
      dates[1],
    );
  const early = cell.periods[0];
  return `# ${r.title} · ${r.cell}

Colorado coverage review • ${run.stamp} • model ${run.version} • ${r.id}

## Question

Why are ${r.taxon} records less frequent here than in comparable terrain? The target is a survey gap. This result does not identify a species.

## Evidence

- ${cell.region}, centered on ${cell.lat}°, ${cell.lng}°. Half-degree cell, median elevation ${cell.elevation} m, relief ${cell.relief} m.
- [2018–2025 GBIF query](${link(r.cell)}) returned ${r.observed} records for order ${r.key} among ${r.effort} across 17 orders. The matched median implies ${r.expected.toFixed(1)} records, a ${Math.round(r.gap * 100)}% shortfall.
- [2010–2017 comparison](${gridUrl(cell, dates[0])}) yielded ${early.orders[r.key]} among ${early.effort}. Counts from different periods reflect changes in reporting.
- Score ${r.score}/100. Contributions for shortfall, peer support, terrain similarity and expected count are ${r.points.map((p) => p.toFixed(2)).join(", ")}.
- [Relevant literature search](https://search.crossref.org/?q=${encodeURIComponent("Colorado " + r.taxon + " biodiversity")}).

| Peer | Order records | All 17 orders | Terrain distance |
| --- | ---: | ---: | ---: |
${r.neighbors.map((p) => "| [" + p.cell + "](" + link(p.cell) + ") | " + p.observed + " | " + p.effort + " | " + p.d.toFixed(3) + " |").join("\n")}

${r.id === "C10-1458" ? "[Publisher sensitivity analysis](https://github.com/Nogor-design/terra-incognita/blob/main/reports/high-plains.md)" : ""}

## Review plan

Compare dataset providers, months, access and sampling protocols. Check whether one overrepresented order inflates the denominator. Compare local vegetation or water availability with peers before interpreting a difference. Dismiss the lead if matching effort or habitat explains it. Otherwise ask a regional curator to check unresolved archived material.

## Review status

${review.status || "Unreviewed"}
${
  review.notes
    ? "\n" +
      review.notes
        .split("\n")
        .map((x) => "> " + x)
        .join("\n")
    : ""
}

[Method and sources](https://github.com/Nogor-design/terra-incognita/blob/main/docs/RESEARCH.md)
`;
}
