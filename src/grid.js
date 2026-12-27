export const dates = ["2010,2017", "2018,2025"];
export const cells = Array.from({ length: 112 }, (_, n) => {
  const row = Math.floor(n / 14),
    col = n % 14;
  return {
    cell: String.fromCharCode(65 + row) + String(col + 1).padStart(2, "0"),
    lat: 40.75 - row * 0.5,
    lng: +(-108.8 + col * 0.5).toFixed(2),
  };
});
export function gridUrl({ lat, lng }, year) {
  const range = (c) =>
    [(c - 0.25).toFixed(6), (c + 0.249999).toFixed(6)].join(",");
  return (
    "https://api.gbif.org/v1/occurrence/search?" +
    new URLSearchParams({
      country: "US",
      year,
      decimalLatitude: range(lat),
      decimalLongitude: range(lng),
      hasGeospatialIssue: "false",
      limit: 0,
      facet: "orderKey",
      facetLimit: 500,
    })
  );
}
