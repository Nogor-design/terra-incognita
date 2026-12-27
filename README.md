# Terra Incognita

[Open the live dashboard](https://terra-incognita-beta.vercel.app/#research) · [v0.2 features, science and setup](docs/RESEARCH.md) · [Weekly report](https://github.com/Nogor-design/terra-incognita/blob/surveys/reports/weekly.md) · [First case study](reports/high-plains.md)

## Version 0.2

Research compares GBIF observations across 112 Colorado grid cells and 17 orders. EPA ecoregions, median elevation and relief determine which cells are comparable. The initial scan found 297 reporting gaps and shortlisted ten. Open any result to inspect peers, search Crossref, save a review decision and download an evidence package. GitHub Actions refreshes the data and reports weekly. The site can read a Supabase mirror when configured.

**Use this as a review queue.** The historical check recovered 7 of 20 later reporting signals versus 9.54 expected with random selection. No score is a discovery probability. Check [the limitations](docs/RESEARCH.md#validation-and-first-results) before interpreting a lead.

A Colorado biodiversity atlas for choosing what to investigate next. Start with **Rocky Mountain shrews**, inspect the comparison areas and review explanations for a low count. Switch to **Explore** to run the same comparison elsewhere.

[Feature guide](docs/FEATURES.md) · [Methods, sources and limitations](docs/SCIENCE.md) · [Development and deployment](docs/OPERATIONS.md) · [Prioritized improvements](docs/ROADMAP.md)

## Original atlas features retained in v0.2

- 12 curated research questions across nine GBIF taxa, including mammals, insects, fungi and cave fauna.
- A regional terrain map, linked evidence, alternative explanations and suggested next checks.
- A reproducible snapshot of 24 GBIF count queries, with optional live comparisons.
- Transparent review priorities, search, filters, local notes, saved leads and CSV export.

The tool estimates differences in **record coverage**. It does not infer a new species, estimate abundance, or locate individual animals. Map ratings are editorial. Research uses aggregate data. There is no trained predictive model in this release. The generated illustrations are for navigation only.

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

Map files and the starting counts are bundled. Research checks the public weekly snapshot and can send search terms to Crossref. Live map lookups contact GBIF directly with a taxon, coarse bounds and date range. Notes and bookmarks remain in this browser profile unless exported. CSV includes notes. Keep private information and sensitive localities out of the public repository.

See [data credits and references](docs/SCIENCE.md#credits) before reusing material. The npm private flag prevents accidental registry publication. The GitHub source repository is public.
