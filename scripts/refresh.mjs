import { leads } from "../src/catalog.js";
import { scan } from "../src/model.js";
import { writeFile } from "node:fs/promises";
const out = {};
for (const l of leads) {
  out[l.id] = await scan(l, new AbortController().signal);
  console.log(l.id, out[l.id]);
}
await writeFile("src/counts.json", JSON.stringify(out, null, 2) + "\n");
