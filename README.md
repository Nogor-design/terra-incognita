# Terra Incognita

A Colorado biodiversity atlas for choosing what to investigate next. Start with **Rocky Mountain shrews**, inspect the comparison areas and review explanations for a low count. Switch to **Explore** to run the same comparison elsewhere.

[Feature guide](docs/FEATURES.md) · [Methods, sources and limitations](docs/SCIENCE.md) · [Development and deployment](docs/OPERATIONS.md) · [Prioritized improvements](docs/ROADMAP.md)

## What ships in v0.1

- 12 curated research questions across nine GBIF taxa, including mammals, insects, fungi and cave fauna.
- A regional terrain map, linked evidence, alternative explanations and suggested next checks.
- A reproducible snapshot of 24 GBIF count queries, with optional live comparisons.
- Transparent review priorities, search, filters, local notes, saved leads and CSV export.

The tool estimates differences in **record coverage**. It does not infer a new species, estimate abundance, or locate individual animals. Ratings are editorial. There is no trained predictive model in this release. The generated illustrations are for navigation only.

## Quick start

Use Node 24 and npm. From the repository root run

```sh
npm ci
npm test
npm run dev -- --port 5196
```

Open http://localhost:5196/. In another terminal, run `npm run smoke` with Chrome installed. For a production bundle use `npm run build` and serve `dist/` from the domain root. No environment variables, database or API keys are required.

## Example

The initial San Juan Mountains snapshot contains 2 *Sorex* records in the inner square and 219 in the whole outer square. The surrounding average is (219 − 2) / 8 = 27.125. Before interpreting that shortfall, compare access, elevation, collection methods and publisher coverage. Two records can correspond to a very different number of individuals.

## Data and privacy

Map files and the starting counts are bundled. Live lookups contact GBIF directly with a taxon, coarse bounds and date range. Notes and bookmarks remain in this browser profile unless exported. CSV includes notes. Keep private information and sensitive localities out of the public repository.

See [data credits and references](docs/SCIENCE.md#credits) before reusing material. The npm private flag prevents accidental registry publication. The GitHub source repository is public.
