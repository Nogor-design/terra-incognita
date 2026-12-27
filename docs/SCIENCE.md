# Evidence, model and limitations

> This page describes the original atlas. See [Research v0.2](RESEARCH.md) for the automated scan, weekly updates, PostGIS and current roadmap.

## Inputs

The [catalog](../src/catalog.js) contains proposed study centers and editorial ratings. The [snapshot](../src/counts.json) holds aggregate responses for each lead. [Model code](../src/model.js) is shared by the refresh script and UI. Only the record-gap component is computed from observations. All other scores are provisional judgments about the research question.

| Lead | GBIF target | Why review it and what could disprove it |
| --- | --- | --- |
| CO-01 | Sorex | [Colorado shrew study](https://academic.oup.com/jmammal/advance-article/doi/10.1093/jmammal/gyag112/9230146) describes detection bias and other lineages. Control for age and wear. |
| CO-02 | Agaricomycetes | [Western snowbank fungi](https://www.ou.edu/cas/botany-micro/ben/ben377.html) suggest short windows. Align fruiting with thaw before comparing. |
| CO-03 | Cynipidae | [Historical Colorado gall](https://gallformers.org/gall/2498) has an unresolved inducer. A known alternate generation may explain it. |
| CO-04 | Pseudoscorpiones | Compare [Colorado caves](https://digitalcommons.usf.edu/kip_articles/10353/) with [Yosemite talus](https://www.depts.ttu.edu/nsrl/publications/downloads/OP297.pdf). Rule out temporary shelter use. |
| CO-05 | Gastropoda | [Arizona springs](https://repository.si.edu/server/api/core/bitstreams/58b06af3-1ff4-47a9-9548-0c33bd5fbad1/content) motivate a basin comparison. The query also includes terrestrial snails. |
| CO-06 | Anura | [New York frog calls](https://www.rutgers.edu/news/hiding-plain-sight-new-frog-species-weird-croak-identified-new-york-city) suggest checking archives. Compare at similar temperatures. |
| CO-07 | Chiroptera | Compare canyon recordings by device to separate echoes from consistent differences. |
| CO-08 | Gracillariidae | [New Zealand leaf miner](https://pubmed.ncbi.nlm.nih.gov/31379443/) motivates comparing aspen photographs by host and season. |
| CO-09 | Coleoptera | [Smokies inventory](https://dlia.org/smokies-species-tally/) motivates collection review. Start with curator backlog. |
| CO-10 | Chiroptera | [Cryptic mammal diversity](https://news.osu.edu/hundreds-of-new-mammal-species-waiting-to-be-found-study-says) motivates forest boundary comparisons. Account for seasonal movement. |
| CO-11 | Sorex | Check incidental catches in archived insect surveys. Rule out equipment changes. |
| CO-12 | Gracillariidae | Look for patterns along rivers. Check whether uneven photography created them. |

The sources support the motivation. They do not validate these centers or ratings. The same query group may represent many unrelated organisms. No catalog entry is an assertion that the suspected species exists.

## Calculation

Two inclusive latitude and longitude range queries use the [GBIF occurrence API](https://techdocs.gbif.org/en/openapi/v1/occurrence), country US, year 2010–2025, the specified taxonKey, hasGeospatialIssue=false and limit=0. The fixed interval keeps incomplete current-year results out. Dates describe retrieval in UTC. GBIF indexing, deletions and taxonomy revisions can change subsequent counts.

For inner count I (0.5° width) and enclosing total T (1.5°), nearby average E = (T − I) / 8. The ring covers eight equivalent squares in angular coordinates. True ground area varies with latitude. When E < 5, mark the gap unknown and award zero gap points. Otherwise G = max(0, 1 − I/E). The comparison is descriptive and has no significance test. Rounding happens after summing the contributions.

| Input | Maximum points | Rationale for a high rating |
| --- | ---: | --- |
| Isolation | 20 | Strong geographic barriers are plausible |
| Unresolved signal | 20 | A publication or historical record identifies an unresolved question |
| Independent support | 15 | Multiple relevant lines of evidence motivate comparison |
| Habitat stability | 10 | Persistence of a refuge is plausible |
| Specialization | 10 | Narrow host, season or habitat association |
| Detection blind spots | 10 | Common methods can miss the target |
| Record gap | 15 | Computed as 15 × G |

Editorial inputs range from 0 (no basis) to 4 (strongest rationale) and contribute rating × maximum / 4. Values 1, 2 and 3 represent weak, moderate and substantial rationale. Priority uses rounded totals, with high ≥60, medium 40–59 and lower <40. At release CO-01 receives 76.25 editorial points plus 13.89 gap points for a rounded 90. A score of 90 **does not mean a 90% likelihood**. No hidden species classifier has been trained or validated.

## Interpretation limits

GBIF records can be duplicated, generalized or biased toward roads, populated areas, particular institutions or seasons. A known absence of suitable habitat can produce the same shortfall as poor surveying. Occurrences are neither independent surveys nor abundance estimates. Dense records can also hide misidentifications. Compare multiple spatial scales and similar habitats before field review. Avoid publishing exact sensitive locations. Follow land access, conservation, collection and community requirements for any independent field research.

## Credits

- GBIF.org occurrence searches, accessed 27 December 2026 for the initial snapshot. For reproducible publication, obtain a DOI-backed download and credit contributing datasets following [GBIF citation guidance](https://www.gbif.org/article/37tpGiBDc40oSAmKIWWC24/citation-guidelines). The CSV links regenerate mutable queries.
- [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) via AWS. United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration. [Attribution details](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- [Natural Earth](https://www.naturalearthdata.com/) public domain 1:10m river centerlines. City labels and state outline are approximate orientation aids. Color represents elevation, not vegetation. One isolated source elevation above 4,500 m was observed in the regional raster. Display values are clipped to the palette and elevation is never used in scoring.
- Leaflet, Lucide, Source Serif 4 and Inter power the interface. The specimen sheet was generated with ImageGen and has no diagnostic value.
