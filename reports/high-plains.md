# Grasshoppers & crickets · C10

Colorado coverage review • 2026-12-27 • model 0.2.0 • C10-1458

## Question

Why are Orthoptera records less frequent here than in comparable terrain? The target is a survey gap. This result does not identify a species.

## Evidence

- High Plains, centered on 39.75°, -104.3°. Half-degree cell, median elevation 1614 m, relief 259 m.
- [2018–2025 GBIF query](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=39.500000%2C39.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) returned 8 records for order 1458 among 1200 across 17 orders. The matched median implies 192.3 records, a 96% shortfall.
- [2010–2017 comparison](https://api.gbif.org/v1/occurrence/search?country=US&year=2010%2C2017&decimalLatitude=39.500000%2C39.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) yielded 5 among 56867. Counts from different periods reflect changes in reporting.
- Score 91/100. Contributions for shortfall, peer support, terrain similarity and expected count are 43.13, 20.00, 12.74, 15.00.
- [Relevant literature search](https://search.crossref.org/?q=Colorado%20Orthoptera%20biodiversity).

| Peer | Order records | All 17 orders | Terrain distance |
| --- | ---: | ---: | ---: |
| [A10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) | 86 | 783 | 0.231 |
| [A11](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.050000%2C-103.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) | 58 | 820 | 0.266 |
| [H13](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=37.000000%2C37.499999&decimalLongitude=-103.050000%2C-102.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) | 129 | 805 | 0.363 |
| [B10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.000000%2C40.499999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) | 61 | 340 | 0.413 |
| [F14](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=38.000000%2C38.499999&decimalLongitude=-102.550000%2C-102.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500) | 130 | 320 | 0.791 |

## Review plan

Compare dataset providers, months, access and sampling protocols. Check whether one overrepresented order inflates the denominator. Compare local vegetation or water availability with peers before interpreting a difference. Dismiss the lead if matching effort or habitat explains it. Otherwise ask a regional curator to check unresolved archived material.

## Review status

Unreviewed


[Method and sources](https://github.com/Nogor-design/terra-incognita/blob/main/docs/RESEARCH.md)

## Publisher sensitivity check · 2026-12-27

Repeat the comparison using the same original peer set and only records from each major dataset. The order panel and study dates remain fixed. The two subsets also contribute to the primary comparison, so this is a sensitivity check, not independent replication.

### [iNaturalist Research-grade Observations](https://doi.org/10.15468/ab3s5x)

| Cell | Orthoptera | Records across 17 orders | Share |
|---|---:|---:|---:|
| [C10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=39.500000%2C39.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 5 | 182 | 2.75% |
| [A10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 44 | 461 | 9.54% |
| [A11](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.050000%2C-103.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 44 | 635 | 6.93% |
| [H13](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=37.000000%2C37.499999&decimalLongitude=-103.050000%2C-102.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 56 | 694 | 8.07% |
| [B10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.000000%2C40.499999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 35 | 243 | 14.40% |
| [F14](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=38.000000%2C38.499999&decimalLongitude=-102.550000%2C-102.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=50c9509d-22c7-4a22-a47d-8c48425ef4a7) | 36 | 203 | 17.73% |

The peer median implies 17.4 records against 5 observed. The shortfall persists at the 25% threshold.

### [C.P. Gillette Museum of Arthropod Diversity](https://doi.org/10.15468/k0aett)

| Cell | Orthoptera | Records across 17 orders | Share |
|---|---:|---:|---:|
| [C10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=39.500000%2C39.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 3 | 20 | 15.00% |
| [A10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 42 | 291 | 14.43% |
| [A11](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.500000%2C40.999999&decimalLongitude=-104.050000%2C-103.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 14 | 79 | 17.72% |
| [H13](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=37.000000%2C37.499999&decimalLongitude=-103.050000%2C-102.550001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 72 | 89 | 80.90% |
| [B10](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=40.000000%2C40.499999&decimalLongitude=-104.550000%2C-104.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 26 | 96 | 27.08% |
| [F14](https://api.gbif.org/v1/occurrence/search?country=US&year=2018%2C2025&decimalLatitude=38.000000%2C38.499999&decimalLongitude=-102.550000%2C-102.050001&hasGeospatialIssue=false&limit=0&facet=orderKey&facetLimit=500&datasetKey=323b0e80-5e4b-4cc4-936a-d93fc8cae9bc) | 94 | 103 | 91.26% |

At least one cell has fewer than 40 panel records. Treat this subset as descriptive only.

## Disposition

Keep this as a survey design question. Compare grassland cover and urban development, then restrict peers to similar land use and the same months. Ask collection managers whether survey effort differed between cells. Do not infer an unknown species from a count shortfall.
