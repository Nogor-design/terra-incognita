import { get, elevation, w } from "./dem.mjs";
import { writeFile } from "node:fs/promises";
import { cells } from "../src/grid.js";
import shp from "shpjs";
import inside from "@turf/boolean-point-in-polygon";
const url =
  "https://dmap-prod-oms-edc.s3.us-east-1.amazonaws.com/ORD/Ecoregions/co/co_eco_l3.zip";
const regions = await shp(await (await get(url)).arrayBuffer());
const data = {};
for (const { cell, lat, lng } of cells) {
  const sample = [];
  const hits = new Map();
  // Regular 15 x 15 sampling includes the center, excluding boundary points.
  for (let i = -7; i <= 7; i++)
    for (let j = -7; j <= 7; j++) {
      const lon = lng + i / 30,
        phi = lat + j / 30;
      const x = Math.floor(((lon + 180) * 65536) / 360) - 49 * 256;
      const y =
        Math.floor(
          (1 - Math.asinh(Math.tan((phi * Math.PI) / 180)) / Math.PI) * 32768,
        ) -
        94 * 256;
      const z = elevation[y * w + x];
      if (!(z > 0 && z < 4500)) throw Error("Check DEM in " + cell);
      sample.push(z);
      if (i % 3 === 0 && j % 3 === 0) {
        const reg = regions.features.find((f) => inside([lon, phi], f))
          ?.properties.US_L3NAME;
        if (reg) hits.set(reg, (hits.get(reg) || 0) + 1);
      }
    }
  const [region, hit] = [...hits].sort((a, b) => b[1] - a[1])[0];
  sample.sort((a, b) => a - b);
  data[cell] = {
    region,
    purity: hit / 25,
    elevation: Math.round(sample[112]),
    relief: Math.round(sample[202] - sample[22]),
  };
}
await writeFile("data/habitat.json", JSON.stringify(data, null, 2) + "\n");
