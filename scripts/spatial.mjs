import { PGlite } from "@electric-sql/pglite";
import { postgis } from "@electric-sql/pglite-postgis";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import snapshot from "../data/observations.json" with { type: "json" };
import habitat from "../data/habitat.json" with { type: "json" };
import { prepare } from "../src/research.js";
const grid = prepare(snapshot, habitat);
const db = new PGlite({ extensions: { postgis } });
try {
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(await readFile("supabase/001_atlas.sql", "utf8"));
  const features = grid.map((c) => ({
    cell: c.cell,
    region: c.region,
    elevation: c.elevation,
    relief: c.relief,
    area:
      "SRID=4326;POLYGON((" +
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
        [-1, -1],
      ]
        .map(
          ([x, y]) =>
            (c.lng + x / 4).toFixed(2) + " " + (c.lat + y / 4).toFixed(2),
        )
        .join(",") +
      "))",
  }));
  for (const f of features)
    await db.query(
      "insert into public.survey_cells values ($1,$2,$3,$4,$5)",
      Object.values(f),
    );
  await db.query("insert into public.survey_runs values ($1,$2)", [
    snapshot.stamp,
    JSON.stringify(snapshot),
  ]);
  await db.exec("set search_path = public,extensions;");
  const { rows } = await db.query(
    "select count(*)::int as cells, count(distinct region)::int as regions, round(st_area(st_union(area))::numeric,3) as span, bool_and(st_isvalid(area)) as valid from survey_cells",
  );
  assert.equal(rows[0].cells, 112);
  assert.equal(+rows[0].span, 28);
  assert(rows[0].valid);
  assert.equal(
    (
      await db.query(
        "select cell from survey_cells where st_contains(area,st_setsrid(st_point(-108.8,40.75),4326))",
      )
    ).rows[0].cell,
    "A01",
  );
  await db.exec("set role anon;");
  assert.equal(
    (await db.query("select stamp from public.survey_runs")).rows.length,
    1,
  );
  await assert.rejects(
    db.exec("update public.survey_runs set stamp=current_date"),
    /permission denied/,
  );
  console.log("Spatial validation passed", rows);
  if (process.argv.includes("--publish")) {
    const url = process.env.SUPABASE_URL,
      key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key)
      throw Error("Publication requires the survey database environment");
    for (const [name, body] of [
      ["survey_cells", features],
      ["survey_runs", [{ stamp: snapshot.stamp, payload: snapshot }]],
    ]) {
      const res = await fetch(new URL("/rest/v1/" + name, url), {
        method: "POST",
        headers: {
          apikey: key,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates,return=minimal",
        },
        body: JSON.stringify(body),
        redirect: "error",
      });
      if (!res.ok)
        throw Error("Supabase rejected " + name + " (" + res.status + ")");
    }
  }
} finally {
  await db.close();
}
