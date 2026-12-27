import sharp from "sharp";
import { writeFile } from "node:fs/promises";
// Decode Terrarium tiles in the same Web Mercator grid as Leaflet.
const w = 2048,
  h = 1792,
  z = 8,
  x0 = 49,
  y0 = 94;
const elevation = new Float32Array(w * h);
const rgb = Buffer.alloc(w * h * 3);
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
      if (r.ok) return r;
    } catch {}
  }
  throw new Error(url);
}
for (let y = 0; y < h / 256; y++)
  await Promise.all(
    Array.from({ length: w / 256 }, async (_, x) => {
      const resp = await get(
        "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/" +
          z +
          "/" +
          (x + x0) +
          "/" +
          (y + y0) +
          ".png",
      );
      const pixels = await sharp(Buffer.from(await resp.arrayBuffer()))
        .removeAlpha()
        .raw()
        .toBuffer();
      if (pixels.length !== 196608) throw Error("Unexpected tile dimensions");
      for (let p = 0; p < 65536; p++)
        elevation[(256 * y + (p >> 8)) * w + 256 * x + (p % 256)] =
          pixels[3 * p] * 256 +
          pixels[3 * p + 1] +
          pixels[3 * p + 2] / 256 -
          32768;
    }),
  );
// Clamp isolated elevation spikes to the visualization palette below.
const ramp = [
  [0, 248, 234, 207],
  [1450, 240, 225, 192],
  [1850, 228, 214, 174],
  [2200, 196, 204, 150],
  [2600, 157, 184, 125],
  [2950, 137, 167, 115],
  [3230, 179, 185, 141],
  [3500, 216, 205, 174],
  [3900, 247, 242, 226],
  [5000, 255, 255, 255],
];
for (let i = 0; i < w * h; i++) {
  const a = Math.max(1, Math.min(elevation[i], 4900)),
    j = ramp.findIndex((r) => r[0] > a),
    lo = ramp[j - 1],
    hi = ramp[j],
    t = (a - lo[0]) / (hi[0] - lo[0]);
  let shade = 0;
  for (const d of [1, 4, 12]) {
    const delta =
      (elevation[i + d] ?? a) -
      (elevation[i - d] ?? a) +
      (elevation[i + d * w] ?? a) -
      (elevation[i - d * w] ?? a);
    if (d < 12) shade += Math.tanh(delta / (230 * d)) * (d === 1 ? 71 : 32);
    if (d === 12) shade += Math.tanh(delta / 1600) * 17;
  }
  for (let c = 0; c < 3; c++)
    rgb[i * 3 + c] = Math.max(
      0,
      Math.min(255, lo[c + 1] * (1 - t) + hi[c + 1] * t + shade),
    );
}
await sharp(rgb, { raw: { width: w, height: h, channels: 3 } })
  .webp({ quality: 92 })
  .toFile("public/relief.webp");
const rivers = await (
  await get(
    "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_rivers_lake_centerlines.geojson",
  )
).json();
const lines = [];
for (const { geometry: g } of rivers.features) {
  for (const path of g.type === "LineString"
    ? [g.coordinates]
    : g.coordinates) {
    let run = [];
    for (const [x, y] of path) {
      if (x > -112 && x < -99 && y > 34 && y < 44)
        run.push([+y.toFixed(4), +x.toFixed(4)]);
      else {
        if (run.length > 1) lines.push(run);
        run = [];
      }
    }
    if (run.length > 1) lines.push(run);
  }
}
await writeFile("public/rivers.json", JSON.stringify(lines));
