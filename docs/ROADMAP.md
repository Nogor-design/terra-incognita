# Improvements and validation plan

> This page describes the original atlas. See [Research v0.2](RESEARCH.md) for the automated scan, weekly updates, PostGIS and current roadmap.

These are proposals, separate from the [shipped features](FEATURES.md). Prioritize the quality of evidence before extending the map or adding automated claims.

## Next release · Make comparisons more trustworthy

| Improvement | Work and dependencies | Acceptance check |
| --- | --- | --- |
| Survey effort | Add publisher, observation method, independent event and seasonal counts. Deduplicate overlapping datasets using stable identifiers. | Re-ingesting the same occurrence leaves independent event counts unchanged. Show both raw and adjusted results. |
| Comparable habitat | Compare equal-area cells matched by elevation, land cover and access. Keep an unadjusted baseline. | Display matched sample size and suppress conclusions with too few comparable cells. |
| Uncertainty | Test sensitivity to spatial scale, year window and small denominators. | Flag any lead whose priority changes by a tier under plausible alternatives. |
| Review provenance | Record the rationale, author, citation, date and disagreement for each rating. | Every reported score traces to frozen inputs and a scoring version. |
| Research exports | Add source URLs, reviewer status, versioned JSON import and custom saved areas. | A round trip restores notes and comparison bounds without silently overwriting newer edits. |
| Accessibility | Test screen readers, keyboard navigation, high zoom, focus return, reduced motion and non-color cues. | All research actions remain usable without a pointer. |
| Performance | Compress the illustration sheet for delivery, tile high-resolution terrain on demand and cache successful lookups briefly. | Measure cold and warm mobile loads. No stale result can appear under another center. |

## Validation before prediction

1. Define independent cases with verified description dates. Distinguish field discoveries from revisions of existing collections. Include ordinary taxonomic corrections and well-surveyed areas as controls.
2. Rebuild inputs using sources actually available before each cutoff. Filter publication and ingestion dates alongside event dates. Modern GBIF searches alone cannot reconstruct historical knowledge.
3. For the shrew example freeze evidence before 2012. Exclude the discovery paper, post-discovery classifications, today's manually selected centers and ratings from training and evaluation. Establish a statewide grid independently.
4. Hold out entire regions and clades. Compare against random selection, survey gaps alone and habitat richness alone using identical review budgets.
5. Publish recall among the top K areas, precision of expert-accepted leads, effort per accepted lead, uncertainty intervals and failures by group. Unresolved cases remain unlabeled. Do not treat them as confirmed negatives.
6. Require prospective independent expert review before making predictive claims. Retain the simpler method if a trained model cannot improve on baseline performance.

## Research extensions

| Capability | First experiment | Main failure to rule out |
| --- | --- | --- |
| Museum morphology | Compare licensed skull scans using species, age and equipment controls. | Batch artifacts and wear |
| Incidental observations | Index non-target animals in archive notes, owl pellet records and background subjects in photos. | Duplicate sightings and misidentifications |
| Ecoacoustics | Cluster recurring unclassified calls across devices and dates. | Echoes, weather and device signatures |
| Host relationships | Match leaf trails and galls to plants, dates and regional taxonomic keys. | Known life stages, host errors or other occupants |
| Historical isolation | Overlay past glaciation, habitat continuity and natural barriers. | Assuming present isolation persisted through time |
| Seasonal windows | Align observations with snowmelt and rain calendars. | Survey schedules masquerading as species behavior |
| Environmental records | Compare published, aggregated biodiversity detections with conventional records. | Incomplete reference libraries and transported signals |
| Geographic expansion | Start with one independently reviewed Appalachian or Great Basin pilot. | Applying Colorado weights without local validation |

## Shared research workspace

Introduce Supabase/PostGIS when multi-device persistence, authenticated collaboration or regional spatial joins justify operating a backend. Separate public redacted leads from private annotations, source snapshots and reviewer decisions. Use owner-scoped row-level security, explicit project membership and server-only administrative credentials. Test cross-account isolation, deletion, export and backup restoration before migration. Offer opt-in import of local notes. Preserve the anonymous read-only atlas.

Future publication should require qualified review, coarse public locations, license checks, community participation and a clear way to correct or withdraw claims. Avoid mapping sensitive locality details or disclosing unpublished observations without permission.
