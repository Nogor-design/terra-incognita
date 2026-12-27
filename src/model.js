export const factors = [
  "Isolation",
  "Unresolved signal",
  "Independent support",
  "Habitat stability",
  "Specialization",
  "Detection blind spots",
  "Record gap",
];
export const weights = [20, 20, 15, 10, 10, 10, 15];
export function urlFor(l, width) {
  const range = (c) =>
    [c - width / 2, c + width / 2].map((x) => x.toFixed(3)).join(",");
  return (
    "https://api.gbif.org/v1/occurrence/search?" +
    new URLSearchParams({
      country: "US",
      taxonKey: l.key,
      year: "2010,2025",
      decimalLatitude: range(l.lat),
      decimalLongitude: range(l.lng),
      hasGeospatialIssue: "false",
      limit: 0,
    })
  );
}
export async function scan(l, signal) {
  const [inner, total] = await Promise.all(
    [0.5, 1.5].map(async (width) => {
      const res = await fetch(urlFor(l, width), {
        signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
      });
      if (!res.ok) throw Error("GBIF unavailable");
      const { count } = await res.json();
      if (!Number.isSafeInteger(count) || count < 0)
        throw Error("Invalid count");
      return count;
    }),
  );
  if (total < inner) throw Error("Overlapping counts inconsistent");
  return { inner, total, date: new Date().toISOString().slice(0, 10) };
}
export function coverage(data) {
  const expected = (data.total - data.inner) / 8;
  const gap = expected < 5 ? null : Math.max(0, 1 - data.inner / expected);
  return { gap, expected };
}
export function rank(l, data) {
  const { gap, expected } = coverage(data);
  const values = [...l.ratings.map((v) => v / 4), gap ?? 0];
  const score = Math.round(
    values.reduce((sum, v, i) => sum + v * weights[i], 0),
  );
  return {
    ...l,
    ...data,
    expected,
    gap,
    values,
    score,
    priority: score >= 60 ? "High" : score >= 40 ? "Medium" : "Lower",
  };
}

export function exportRows(items, book) {
  const rows = [
    [
      "ID",
      "Title",
      "Region",
      "Group",
      "GBIF taxon",
      "Latitude",
      "Longitude",
      "Priority",
      "Score",
      "Inner records",
      "Outer total",
      "Nearby average",
      "Gap fraction",
      "Retrieved UTC",
      "Inner query",
      "Outer query",
      "Question",
      "Alternative",
      "Next check",
      "Saved",
      "Notes",
    ],
  ];
  for (const l of items)
    rows.push([
      l.id,
      l.title,
      l.place,
      l.group,
      l.taxon,
      l.lat,
      l.lng,
      l.priority,
      l.score,
      l.inner,
      l.total,
      l.expected,
      l.gap,
      l.date,
      urlFor(l, 0.5),
      urlFor(l, 1.5),
      l.question,
      l.alternative,
      l.next,
      !!book[l.id]?.saved,
      book[l.id]?.notes,
    ]);
  return serialize(rows);
}
export function serialize(rows) {
  return rows
    .map((row) =>
      row
        .map((x) => {
          const v = String(x ?? "");
          const safe =
            typeof x === "string" && /^[\s]*[=+@-]/.test(v) ? "'" + v : v;
          return '"' + safe.replaceAll('"', '""') + '"';
        })
        .join(","),
    )
    .join("\r\n");
}
