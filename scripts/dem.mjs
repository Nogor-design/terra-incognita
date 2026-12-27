import sharp from "sharp";

// Decode Terrarium tiles in the same Web Mercator grid as Leaflet.
const w = 2048,
  h = 1792,
  z = 8,
  x0 = 49,
  y0 = 94;
const elevation = new Float32Array(w * h);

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

export { elevation, w, h, get };
