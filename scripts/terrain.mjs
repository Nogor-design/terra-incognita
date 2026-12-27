import sharp from "sharp";
import { writeFile } from "node:fs/promises";
import { elevation, w, h, get } from "./dem.mjs";
const rgb = Buffer.alloc(w * h * 3);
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
