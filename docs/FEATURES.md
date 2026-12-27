# Feature guide · v0.1

> This page describes the original atlas. See [Research v0.2](RESEARCH.md) for the automated scan, weekly updates, PostGIS and current roadmap.

## Plan a review

1. On **Map**, type a region, group, scientific taxon, ID or keyword from the research question. Search ignores case. The visible count and map pins follow the results.
2. Open **Filters**. Multiple priorities form a union, as do multiple groups. Selecting both a group and priority requires both. Changes apply immediately. Clear filters leaves search intact.
3. Sort by **Priority** for review order, **Record gap** for the largest proportional shortfall or **Name** for alphabetical order. Insufficient comparisons sort last under Record gap.
4. Click a row or map symbol. A solid square represents the study area. The larger dashed square gives its context. The dashed Colorado border is approximate. Use the layer selector to switch to grayscale relief, plus and minus to zoom and the target button to restore the regional view.
5. Open the score breakdown. Compare the question, local counts, alternative explanation, proposed check and linked publications. Some references describe analogous systems elsewhere. No pin indicates a verified animal location.
6. Refresh counts if needed. This recalculates the score in memory and can change sorting or filter membership. The detail remains open until you leave it. Reloading restores the shipped snapshot.
7. Add research notes, bookmark promising leads and review **Saved**. Returning via a navigation tab clears search and filters. Removing a bookmark retains notes. Clear the note to remove its text.

## Compare a new area

**Explore** offers the nine taxonomic queries from the catalog. Select a group, click or tap the map, or move in quarter-degree increments using the direction buttons. Centers are rounded to two decimals and limited to the regional map window (36–42° N, 110.5–100.5° W), including surrounding states. Panning on its own leaves the center unchanged.

Select **Compare GBIF records**. Look for both the absolute counts and the shortfall. Switch location or group to start a new comparison. Export before changing the selection. Custom comparisons do not receive editorial scores or bookmarks. Query links show the GBIF count responses in JSON.

## Export and persistence

| View | CSV scope |
| --- | --- |
| Map or Saved list | All matching rows in displayed order |
| Lead detail | Current lead including notes and bookmark flag |
| Explore | Last successful comparison for the selected center and taxon |
| No results | Export disabled |

Each CSV includes center coordinates, taxon, raw counts, surrounding average, gap fraction, query URLs and retrieval date. Empty gap means inadequate supporting data. Custom rows leave editorial fields blank. CSV quotes embedded punctuation and prefixes formula-like text with an apostrophe.

Local storage uses the origin-specific key `terra-v1`. Different devices, profiles and preview URLs have separate data. Clearing site storage removes saved work. Storage failures trigger a warning. Export is one-way in this release. There are no user accounts, shared annotations, background uploads or automatic synchronization.

## What to do with a lead

Record the relevant evidence, competing explanations, and a condition that would rule the lead out. A matched record in an existing species revision may resolve it immediately. For a credible unresolved pattern, consult a qualified taxonomist and the relevant collection. The atlas is unsuitable for navigation or planning access to sensitive sites.
