# Development and operations

> This page describes the original atlas. See [Research v0.2](RESEARCH.md) for the automated scan, weekly updates, PostGIS and current roadmap.

## Architecture

A static Vite application runs React and Leaflet entirely in the browser. The catalog, GBIF snapshot, illustrations, fonts and terrain are versioned with the app. A new visit requires a working site connection. There is no offline service worker. Optional live GBIF lookups require network access.

| File | Responsibility |
| --- | --- |
| src/main.jsx | Navigation, filters, review panel, persistence, exports and query lifecycle |
| src/Atlas.jsx | Leaflet, projection, terrain, markers, study rectangles and map controls |
| src/catalog.js | Source URLs, taxonomic keys, editorial questions and ratings |
| src/model.js | GBIF requests, validation, scoring and CSV serialization |
| src/counts.json | Snapshot keyed by stable lead ID |
| scripts/refresh.mjs | Fetch all count pairs and write the snapshot after all requests succeed |
| scripts/terrain.mjs | Rebuild Web Mercator relief and regional river geometry |
| scripts/smoke.mjs | Browser regression tests with an isolated Chrome profile |

## Local development and testing

Use Node 24 with npm and a current Chrome installation. Install with `npm ci`. The lockfile pins resolved versions. Run the following commands in separate terminals for the server and checks.

```sh
npm run dev -- --port 5196
```

```sh
npm test
npm run smoke
npm run build
npm run preview
```

Smoke tests default to http://localhost:5196/. Set ATLAS_URL to the preview URL or deployed origin to test a build. Set CHROME_CHANNEL to chromium if using an installed Playwright Chromium. QA_IMAGES=1 writes ignored PNG captures with a .local suffix. The script tests pin reachability at four sizes, opens a lead, checks persistence and CSV, filters and searches, moves a custom center, mocks GBIF for deterministic rendering, and checks for uncaught page errors. For a live check open Explore, run a comparison and inspect both linked counts. Node tests cover snapshot integrity, scoring, thin comparison areas, request ranges, invalid responses and CSV safety.

## Maintain the dataset

1. Add a reference to sources in src/catalog.js. Check whether the reference supports a local claim or only an analogy.
2. Use a unique stable ID, broad study center, icon/taxon index, six ratings in model order, source keys, question, competing explanation and next check. ID changes disconnect existing notes. Add a new illustration mapping if extending the nine groups.
3. Verify the GBIF backbone key and scientific rank with the [Species API](https://techdocs.gbif.org/en/openapi/v1/species). The selected rank determines the scope of the comparison.
4. Run `npm run refresh` with internet access. This makes two count requests per lead. Inspect the snapshot diff and anomalous zeros. Update the catalog cardinality and expected filter totals in tests if adding leads, and revise the feature guide.
5. Run tests, build, inspect a local preview and commit the catalog and snapshot together. No scheduled refresh runs in production.

Use `npm run terrain` only when rebuilding the map. It downloads 56 zoom-8 Terrarium tiles and the Natural Earth river file. The script decodes elevation, applies a color ramp and multi-scale directional shading, and writes public/relief.webp and public/rivers.json. Upstream assets may change. Keep the committed versions for repeatable builds. Adjust tile bounds in both the script and Atlas.jsx when expanding the region.

## Deployment

The public GitHub repository Nogor-design/terra-incognita is connected to the Vercel project terra-incognita. The production branch is main. Review change sets before pushing. Vercel builds with npm run build and serves dist from the project root as configured in vercel.json. Confirm the deployment's Git SHA, home page and asset responses. Check a live query separately. For rollback, revert the affected commit in Git and verify its replacement deployment. No data migration is needed.

No Supabase project is required. Notes persist per browser origin. Avoid committing any .env files or the Vercel project directory. Keep real observation details and personal review materials outside the public tree.

## Troubleshooting

- **GBIF error** — Failed requests, timeouts or inconsistent totals leave the prior result intact. Wait for service recovery and retry. A zero is accepted only from a valid response.
- **Missing notes** — Check the same browser profile and domain. Private sessions, blocked storage and site-data clearing affect persistence. There is no server backup.
- **Empty list** — Return to Map to reset filters. A blank Saved tab is expected until the first bookmark.
- **Missing terrain** — Check /relief.webp and /rivers.json, the static output folder and root hosting. The regional assets are deployed with the application.
- **Build warnings** — Lucide includes client directives that Vite may report during bundling. This application renders entirely on the client.
