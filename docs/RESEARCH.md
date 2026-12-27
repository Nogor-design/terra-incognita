# Research · v0.2

[Open Research](https://terra-incognita-beta.vercel.app/#research) · [Latest weekly report](https://github.com/Nogor-design/terra-incognita/blob/surveys/reports/weekly.md) · [High Plains example](../reports/high-plains.md)

## Read the map

**Shortlist** shows up to ten automatically prioritized cell and order pairs. Numbers on the map are shortlist ranks. **All gaps** includes every qualifying comparison. The color of a cell represents its highest visible score. Uncolored cells have no visible result under the current filters. A blank area may be poorly sampled. Select a colored cell to see its highest scoring visible result, or use the list to reach every result. The selected cell has a dark outline and its matched cells are highlighted in teal.

Filter by taxonomic order and review status. Mark a result Investigating, Promising or Dismissed. A dismissal removes it from Active reviews. Choose Dismissed to restore it. Review state and notes persist locally by cell and order across snapshots. Scores never depend on your decisions. If a comparison no longer qualifies, its notes remain in storage but are absent from the current list. Export before changing devices. CSV covers the selected result, visible rows or full shortlist on Report. Markdown evidence packages include notes. The public weekly summary never includes local review data.

Select **Report** for a historical check, the downloadable summary and a Crossref search. Individual leads prefill an editable search with geography and taxon. Submitting sends only those search terms to [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/). Metadata results are unreviewed suggestions. Confirm the paper and the geography before counting it as evidence.

## Survey frame

- **Space.** A 14 by 8 grid of half-degree cells covers the approximate Colorado bounding box from 37 to 41° N and 109.05 to 102.05° W. The northwest cell is A01. Rows run south and columns east. Queries include points in the US inside each box, not an exact administrative boundary. Upper bounds are reduced by one millionth of a degree to avoid counting edge coordinates twice. Points finer than that precision can be missed. Degree cells vary in ground area.
- **Terrain.** Sample [Mapzen Terrarium](https://registry.opendata.aws/terrain-tiles/) zoom 8 at 225 regular points per cell. Elevation is the median and relief approximates p90 minus p10. United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. See [terrain credits](SCIENCE.md#credits).
- **Habitat.** Assign the most frequent [EPA Colorado Level III ecoregion](https://www.epa.gov/eco-research/ecoregion-download-files-state-region-8) across 25 sample points per cell. The fraction in that region indicates how mixed a cell is. Habitat matching uses broad physical proxies. A shared region does not guarantee similar vegetation, water or land use.
- **Occurrences.** Two [GBIF order facets](https://techdocs.gbif.org/en/openapi/v1/occurrence) per cell cover 2010–2017 and 2018–2025. US georeferenced records with flagged geospatial issues are excluded. The snapshot contains counts only. The fixed windows exclude incomplete years. Weekly updates capture backfills, removals and revisions within those windows. The date is the retrieval date. No observations of individual animals are republished.
- **Taxonomy.** See the [17 orders and GBIF keys](../src/research.js). Keys were checked using the GBIF species match API. These are broad groups. One order can contain many common species. Common names in the interface are shorthand. Research is independent of the 12 original hand-selected Map leads.

## Model 0.2.0

For each period independently, sum records in the 17 tracked orders to estimate reporting volume. Require at least 40 and exclude cells in which any one order accounts for over 60%. This reduces extreme publisher effects. Counts remain a coarse proxy for sampling effort.

For a target cell, exclude itself and require peers with the same dominant ecoregion and between one quarter and four times the target volume. Compute terrain distance as the square root of the sum of squared elevation difference divided by 600 m squared and squared relief difference divided by 550 m squared. Keep up to five nearest peers with distance at most one. Require at least three with positive target-order counts.

Multiply the median peer share of the order by the target volume to obtain E, the matched expectation. Include zero shares. With O observed, define shortfall G = 1 − O/E. Require E ≥ 5 and G ≥ 0.25. Each eligible pair becomes a research question. Sum and round the following contributions.

| Factor | Points |
| --- | ---: |
| Relative shortfall | 45 × G |
| Support | 20 × positive peers / 5 |
| Similarity | 20 × (1 − median terrain distance) |
| Expected count | 15 × min(1, log10(E) / 2) |

Ties favor larger expectations then stable IDs. Shortlist in rank order, with at least four positive peers, similarity ≥ 0.5 and E ≥ 10. Allow one result per cell and at most two per order. Stop at ten. There is no minimum quota. Cells and taxa can share peers, so the leads are not statistically independent.

## Validation and first results

The 27 December 2026 snapshot produced **297 eligible comparisons** across 112 cells and six ecoregions. The ten shortlisted questions met the additional rules. They have not been reviewed by taxonomists.

The historical check independently calculates scores from 2010–2017 counts. Restrict evaluation to targets that meet the later reporting-volume and dominance checks. A recovery requires at least three later records for the order and at least 75% of the original median peer share in the later window. Rank the earlier eligible set by score, relative shortfall alone and smallest raw count. Compare the first 20 in each order with the exact expected recoveries under uniform selection from the same pool.

| Check | Eligible comparisons | Priority | Shortfall | Fewest records | Random mean |
| --- | ---: | ---: | ---: | ---: | ---: |
| Initial exploratory version, before volume ratio and dominance checks | 334 | 9 | 6 | 6 | 9.88 |
| Released model | 195 | 7 | 7 | 7 | 9.54 |

**The score did not beat random selection.** Use it for organizing review. This is a retrospective test of record recovery, not a test of species discoveries. Event dates do not reconstruct the date knowledge became available. The same cases informed design changes. A future validation needs frozen pre-discovery inputs, independent outcomes, matched regions and a holdout set.

The [C10 evidence package](../reports/high-plains.md) compares the pooled result with two publisher subsets. A shortfall remains in the iNaturalist subset. The museum comparison has too little data. Urbanization, collection methods, road access and seasonal variation remain plausible explanations. Neither a shortfall nor the publisher check implies an undescribed species.

## Automation and reproducibility

| Command | Behavior |
| --- | --- |
| npm run habitat | Download Colorado ecoregions and terrain tiles, regenerate data/habitat.json |
| npm run ingest | Request 224 GBIF facets with two workers, bounded retries and an atomic snapshot replacement |
| npm run ingest -- --resume | Continue from the same UTC day's local checkpoint after interruption |
| npm run report | Create reports/weekly.md and reports/evidence.md from the current snapshot |
| npm run case-study | Recheck C10 against two datasets using the current peer set if still eligible |
| npm run spatial | Load the migration into local PGlite with PostGIS and test geometry, spatial lookup and read-only anonymous access |
| npm test | Run original and v0.2 algorithm tests |
| npm run research-smoke | Test Research in Chrome against the development server, including live Crossref and downloads |

[Weekly Colorado survey](../.github/workflows/weekly.yml) runs on Mondays at 13:23 UTC or by manual dispatch from main. It refreshes GBIF, tests the data, builds reports and validates geometry before updating only the aggregate snapshot and reports on the **surveys** branch. The branch was seeded from the release. Retain it when cleaning up branches. See [the latest validation record](https://github.com/Nogor-design/terra-incognita/blob/surveys/reports/last-run.md) and [run history](https://github.com/Nogor-design/terra-incognita/actions/workflows/weekly.yml). The latest snapshot is read on opening Research. If the feed fails validation or cannot be reached, the app uses its bundled snapshot. The interface labels the active source and date. No email is sent.

GBIF queries change over time. Use the pinned snapshot or a specific surveys commit for review. For scholarly use obtain a DOI-backed download and credit underlying datasets according to [GBIF citation guidance](https://www.gbif.org/article/37tpGiBDc40oSAmKIWWC24/citation-guidelines). The case study includes [iNaturalist](https://doi.org/10.15468/ab3s5x) and [C.P. Gillette Museum of Arthropod Diversity](https://doi.org/10.15468/k0aett).

## Optional Supabase mirror

The [schema](../supabase/001_atlas.sql) uses PostGIS in extensions, a GiST index for the 112 public polygons, and one JSON aggregate per run date. Apply it once to a dedicated database. It grants public read access to these two tables with row-level security and reserves writes to the server role. There are no reviewer or private occurrence tables. Local tests use the experimental PGlite PostGIS extension, not a persistent cloud database.

For an authorized Supabase project, set the GitHub Actions variable SUPABASE_URL and encrypted secret SUPABASE_SECRET_KEY. The optional workflow step calls npm run spatial -- --publish to upsert validated cells and the snapshot. Use the project's current secret API key server-side only. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel for public reads. Redeploy and verify the source label. Remove client settings if a mirror becomes stale. The GitHub feed works independently of this integration.

## Next improvements

1. Estimate effort using collection events, publisher, date and protocol. Validate by holding out entire providers and watersheds.
2. Match vegetation, built land and water availability with equal-area cells. Report sensitivity to cell size and flag unstable priorities.
3. Obtain blind reviewer decisions and genuine description dates. Pre-register a comparison before fitting any prediction model. Keep discovery probabilities disabled until calibration is demonstrated.
4. Add authenticated review sync only with per-user policies, deletion and export controls. Keep exact sensitive sites out of public feeds.
