import { gridUrl, dates } from "./grid.js";
export const repo = "https://github.com/Nogor-design/terra-incognita";
export function summary(run) {
  const { test: t } = run;
  return `# Colorado weekly survey • ${run.stamp}

The scan evaluated ${run.grid.length} cells across 17 orders. It identified ${run.rows.length} reporting gaps. The ${run.short.length} shortlisted comparisons below are automatically selected for investigation. They have no expert endorsement and are not probabilities of discovery.

| Area | Order | Target count | Matched expectation | Score |
|---|---|---:|---:|---:|
${run.short
  .map((id) => {
    const r = run.rows.find((x) => x.id === id),
      c = run.grid.find((x) => x.cell === r.cell);
    return (
      "| [" +
      r.cell +
      "](" +
      gridUrl(c, dates[1]) +
      ") · " +
      c.region +
      " | " +
      r.taxon +
      " | " +
      r.observed +
      " | " +
      r.expected.toFixed(1) +
      " | " +
      r.score +
      " |"
    );
  })
  .join("\n")}

## Historical check

Among ${t.pool} eligible earlier comparisons, ${t.ranked} of the top ${t.k} regained reporting share in the later period. A uniform random sample would average ${t.random.toFixed(1)}. Ranking by shortfall alone recovered ${t.gap} and lowest count recovered ${t.sparse}. This is an exploratory check of record recovery only.

## Next review

Audit the top result's publishers and habitat before considering field work. Compare prior weekly snapshots for indexing changes. Earlier observations can be added or reclassified between refreshes.

[Methods and limitations](${repo}/blob/main/docs/RESEARCH.md) · [Report history](${repo}/commits/surveys/reports/weekly.md)
`;
}
