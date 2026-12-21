# AquaTrace | Architecture and product guide

Start with [AGENTS.md](AGENTS.md) for execution order. This document describes the target system. All thresholds below are proposed engineering defaults to review with the pilot data.

**Research question.** Across a large Indian basin, when do satellite storage changes and independent well observations agree, and how do seasonal rainfall patterns relate to their differences?

## Phase 1 — What visitors should see

Open directly into Explore. A visitor should be able to select a basin, identify the observation month, see how conditions changed and download the evidence behind the chart.

```text
AquaTrace           Explore    Methods    Sources      Demo / Pilot
Basin [       ]    Measure [             ]    From [     ] To [     ]
┌───────────────────────────────┬──────────────────────────────────┐
│ Regional map                  │ Selected region · month          │
│ Selected boundary highlighted │ Value + unit · baseline          │
│                               │ Coverage · station count         │
│ Legend · no data key          │ Source · quality note            │
└───────────────────────────────┴──────────────────────────────────┘
Month slider                 Previous / Next available observation
Storage anomaly (mm)     ────────      ──────────
Well depth (m below ground)   •     •      •      •
Rainfall (mm/month)      ▂▃▅▇▃▁▁▂▅▇▅▃             Table / CSV
```

Use a white canvas, dark navy text, teal selection outlines and amber for warnings. Center anomaly colors at zero, use sequential blues for rainfall and hatch unavailable regions. Give signs and text equivalents alongside color. Keep a fixed scale across months for each metric. Show the last observed date separately from the selected month. Below 768 px stack controls, map, summary and plots. Provide visible focus and a native region selector. Keep the synthetic banner visible on every demo page and mark every exported row.

Methods explains formulas, assumptions, holdout results and failure cases. Sources lists product versions, citations, license links, acquisition dates, time coverage and last successful refresh. Link each metric to its method and source.

### Small deployment surface

| Path | Choice | Responsibility |
|---|---|---|
| web/ | Vite, React, TypeScript, React Router with hash routes | Static site, URL state and accessible controls |
| web/src/data/ | fetch, Ajv | Validate JSON, cache by release, abort stale selections |
| web/src/views/ | Leaflet with GeoJSON, Apache ECharts | Polygon selection and synchronized plots with HTML table fallback |
| contracts/ | JSON Schema, shared fixtures | Versioned boundary between Python and browser |
| pipeline/ | Python, uv, Typer, Pydantic | Batch commands and validated config |
| tests/ | pytest, Vitest, Playwright | Numeric reference cases, UI logic and user journeys |
| .github/workflows/ | GitHub Actions | Offline fixture tests, build and approved deployment |

Start with local polygons and no tile service. Precompute regional summaries so a page load never starts a scientific job. Defer accounts, database, custom API, arbitrary polygon uploads and forecasting. Reconsider an API only when prebuilt region files cannot support measured demand.

### Data contract

Use URLs like `#/explore?release=demo-v1&region=r1&metric=tws&from=2020-01&to=2022-12&month=2021-03`. Validate parameters against the manifest and explain corrections. Keep a selected missing month visible.

- `data/current.json` identifies the default release. Resolve once per visit. Pin explicit links to their release.
- `data/<release>/manifest.json` lists schema version, demo flag, creation time, observation range, expected refresh, region IDs, metric definitions, units, baselines, sources, quality rules, file paths and hashes.
- `regions.geojson` contains simplified WGS84 polygons keyed by region ID. Use unsimplified boundaries for analysis.
- `series/<region>.json` contains ordered observations. Key each row by region, month and metric. Load only the selected region. Use identical contracts for fixtures and the pilot.

```json
{"region":"r1","month":"2021-03","metric":"tws","value":null,"unit":"mm","area_fraction":0,"well_count":null,"quality":"missing","source":"demo-grace"}
```

Allow finite values or null. Define quality as ok, missing, low_coverage or withheld. Only ok rows carry values. Preserve valid zeros. Export the filtered rows with release, demo flag, baseline and source IDs. Escape CSV fields and protect spreadsheet readers from formula text while retaining signed numbers.

## Phase 2 — Build one reproducible basin

Select a basin only after checking product footprint, leakage risk, boundary permissions, station continuity and overlapping dates. Avoid district or well-scale satellite claims. Start with GRACE/GRACE-FO, CGWB and IMD. Support documented manual imports where automated access is unavailable. If rights or inputs are missing, keep the real-data gate open.

```text
provider files → immutable raw archive → source adapters → quality checks
   grids → Zarr → weighted regional series ─┐
   visits → Parquet → regional statistics ──┴→ monthly join → indicators
   reserved wells → separate evaluation only                  ↓
                                      validated release → static site
```

Implement `uv run aquatrace run --config configs/pilot.yaml` as an ordered driver for ingest, normalize, aggregate, analyze, validate and publish-local. Support individual stage reruns. Keep private files outside the web root. Each stage writes to a temporary directory, verifies output and atomically promotes it. Cache by input checksums, stage code version and relevant config. Log elapsed time, record counts, rejects and output hashes. Exclude run timestamps from reproducibility comparisons.

1. **Acquire.** Record provider, product ID, revision, URL, access terms, checksum, retrieval date and variable mapping. Use environment secrets and bounded retries. Quarantine malformed files with reasons. Keep small synthetic samples in Git.
2. **Decode.** Use xarray with netCDF4 for labeled grids and h5py for explicit HDF5 paths. Apply scale and offset once, mask fill values before arithmetic and reject unknown dimensions or units. Preserve source time bounds and calendars. Normalize longitude to [-180,180), sort axes and verify CRS. Use pandas and PyArrow for well tables.
3. **Align space.** Use GeoPandas, Shapely and pyproj to intersect native cells with the basin in an appropriate equal-area projection. Cache by grid bounds, mask and geometry version. Compute sum(value × valid overlap area) / sum(valid overlap area). Divide valid area by target basin area for coverage. Initially suppress below 80%. Respect product-specific corrections and document spatial dependence.
4. **Align time.** Use labeled observation months for storage. Sum daily rainfall only for complete calendar months after converting rates using time bounds. Keep mission gaps and absent well visits null. Build a full monthly index and left join each regional series.
5. **Handle wells.** Validate station IDs, coordinates, dates, depth reference and quality codes. Quarantine conflicting duplicates. Split changed datums into distinct series. Assign stations to polygons once with an explicit boundary tie rule. Take median visits per station-month, then median across stations. Suppress below five eligible stations and report changing membership.
6. **Compare.** Freeze a common reference interval after inspecting overlap. Recenter storage on its valid baseline mean. Compute each well’s rise as reference depth minus observed depth before regional aggregation. Use matched baseline months for comparisons. Show absolute depths separately. For seasonal recovery compare the same wells in configured pre- and post-monsoon windows within each year. Report paired counts. Leave incomplete pairs out.
7. **Publish locally.** Validate schemas, units, unique keys, ranges, quality and source references. Copy only explicitly permitted aggregates and geometry. Compare a reference month with independent hand calculations before promoting the release.

## Phase 3 — Establish credibility and performance

**Groundwater estimate.** Treat total water storage as its own indicator. Evaluate NASA land products for soil water, snow and canopy storage and obtain compatible surface-water estimates where material. Convert volumetric soil moisture to water depth using each layer thickness. Sum non-overlapping layers. Align all storage terms to the same area, months and baseline in mm equivalent water.

`groundwater anomaly ≈ total storage anomaly − sum(other storage anomalies)`

Document omitted terms, model dependence, leakage and uncertainty including covariance assumptions. Withhold this layer if material stores are unaccounted for or uncertainty cannot be defended. Keep the comparison dashboard available. Rainfall and optional ERA5 temperature provide context. Never subtract rainfall from storage or convert well depth to storage without a defensible aquifer model.

**Evaluation.** Reserve spatial groups of wells before tuning, targeting 20% with a fixed seed. Require enough stations in each split or expand the pilot. Freeze windows, thresholds and metrics before opening the holdout. Compare paired regional well rises and storage changes using Spearman correlation and sign agreement with paired counts and year-block bootstrap intervals. Report sparse coverage, possible seasonal confounding and disagreements. Avoid error scores across incompatible physical quantities. If only total storage is available, describe this as an association study.

**Trend.** Fit a time slope with calendar-month effects using statsmodels and elapsed years. Start with at least five years, 70% monthly coverage and all seasons represented. Use year-block residual resampling for a 95% interval and flag short records. Show units per year and dates. Avoid attributing causes from correlation.

**Compute.** Start with xarray and Dask chunks of 12 months × 256 × 256 cells adjusted to storage layout. Subset before computing, reuse weights and reduce before converting to pandas. Begin with two workers under a combined 4 GiB target. Measure the full process tree with psutil and track spill, CPU, bytes read and wall time. Compare three runs per configuration on the same machine and cache state. Report median throughput and speedup against serial. Require identical masks and agreement within 1e-6 absolute and relative tolerance for continuous aggregates. Keep serial execution where faster.

**Delivery.** Build with the repository base path for GitHub Pages. Use local private staging until authorized. Target under 1 MB compressed initial transfer and usable controls within three seconds on a documented mobile test profile. Lazy-load charts and map. Check keyboard navigation and WCAG AA contrast. Run monthly refreshes on a trusted machine with private inputs. Deploy a complete validated site artifact containing pinned releases. Retain prior artifacts for rollback. On failure keep the previous release, report the failed stage and show stale status after the expected refresh date. Test restoration before launch.
