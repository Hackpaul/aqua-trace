# AquaTrace | Architecture and product guide

Start with [AGENTS.md](AGENTS.md) for execution order. This document describes the target system. All thresholds below are proposed engineering defaults to review with the pilot data.

## Project records and GitHub workflow

[Hackpaul/aqua-trace](https://github.com/Hackpaul/aqua-trace) is the central workspace and source of truth. The merged baseline is GitHub main. An open PR and its head branch describe work under review. Always check the actual PR state before resuming. Start with [AGENTS.md](AGENTS.md), read [CONTEXT.md](CONTEXT.md), then consult the relevant design section here.

**After every individual task, including blocked attempts and documentation changes, update all three files together.** Record completion evidence or the blocker in AGENTS.md, design impact here, and the next starting point in CONTEXT.md. Where design is unchanged, append a dated entry saying so. Include all three in the task commit and sync through a GitHub PR before the next task. Follow the full procedure in AGENTS.md. Repository documents carry the handoff across computers and chats. Keep data processing local, with only approved artifacts in GitHub.

### Architecture impact log

- 2026-12-21 · DOC-HANDOFF · Added the three-file GitHub workflow and the planned Phase 2 camera, visual effects and computation design. Runtime behavior remains unchanged. The new Phase 2 tasks are unimplemented. [PR #4](https://github.com/Hackpaul/aqua-trace/pull/4) targets the application branch of [PR #3](https://github.com/Hackpaul/aqua-trace/pull/3).

**Research question.** Across a large Indian basin, when do satellite storage changes and independent well observations agree, and how do seasonal rainfall patterns relate to their differences?

## Student laptop setup

Design for third-year ECE teams. Each student should be able to clone the same revision, run the demo, explain one signal and reproduce a teammate’s result. Target ₹0 in required services. Use local CPU processing by default. Treat the GPU as an optional experiment after benchmarking.

### First launch contract

Support Windows student laptops only. Extract the ZIP first. After installing Node.js and Python, double-click Start AquaTrace.cmd for the local production preview. Open the default browser automatically on the assigned loopback port. Keep the console open until Ctrl+C.

For development, run `.\setup.ps1` in PowerShell. Use `-Check` for a build without a server and `-Smoke` for an automatic launch check. Keep browser opening disabled in CI.

Keep the Windows launchers thin. Delegate to one standard-library Python entry point in scripts/ using the detected interpreter. Resolve paths relative to the script, handle spaces and propagate errors. Check prerequisites before changing files. Explain missing tools, incompatible versions, blocked script execution and busy ports without modifying machine-wide settings. Document direct Python invocation if PowerShell scripts are disabled.

Install locked web dependencies with npm ci on first use or lock changes. Generate deterministic fixtures locally. Start Vite on loopback only, print the actual URL and show how to stop with Ctrl+C. Check mode verifies installed versions, fixture validity and the production build without starting a persistent server. Repeat runs must preserve data and local configuration. First installation needs internet. Provide a local preview of the built demo that works disconnected with bundled assets, local polygons and no provider credentials.

### Scientific processing on each laptop

In Phase 2 add `-Science` and `--science` modes. Check uv, run uv sync --frozen in pipeline/ against the committed lockfile, create ignored local data directories and run a small CPU fixture through the pipeline. Run scientific CLI commands from pipeline/. Require explicit opt-in for real downloads with estimated bytes, free-space check and source terms. Keep credentials in each student's environment. Share code, approved aggregates and input checksums through Git. Keep private files and absolute laptop paths local.

Start with a small region and conservative worker limits. Log OS, processor, RAM, versions, commit, input hashes and config with each benchmark. Compare correctness across laptops and speed within one laptop. Only explore GPU acceleration for a measured bottleneck. Include transfer time and require agreement with the CPU reference. No CUDA dependency in the default install.

### ECE demonstration

Use Methods to show how a sampled signal becomes a regional indicator. Let students toggle a trailing three-month mean over raw monthly storage. Require three consecutive valid months, leave gaps blank and label the smoothing delay. For inputs 3, 6, 9, missing, 12 mm the overlay should read blank, blank, 6, blank, blank. Keep trend fitting, validation and raw CSV independent of this display option. Ask students to explain sampling cadence, sensor uncertainty, why well depth and storage use different units, and how worker count affects runtime.

## Phase 1 — What visitors should see

The default route and #/globe open a full-screen Earth workspace. Keep one globe mounted as the user changes tools. A floating inspector presents the selected point, month, three readings and a trend. A shared playback strip changes month. Keep rotation, zoom, recenter and motion controls reachable. On phones put the compact inspector beneath Earth and open details in a dismissible sheet.

Each validated demo polygon supplies an interior point with its original region ID. Project it using the same longitude, tilt and camera as the texture. Use offset labels with leader lines for adjacent points. Suppress back-facing markers. The point selects the region. It never generates a measurement. Join to the release by region ID, month and metric. No estimates for arbitrary coordinates. Label the data synthetic and preserve nulls and real zeros.

Keep #/explore, #/methods and #/sources as URL-addressable panels within the globe. Include the original landscape as #/overview. Keep the basin map, charts, tabular view, CSV, well gauge and film synchronized with the same selection. Closing a tool returns to the globe without resetting the selected data. Back and refresh must restore filters. Avoid background video and globe work when obscured or the tab is hidden.

Use deep teal surfaces, bright type, mint selection outlines and amber for warnings. Center anomaly colors at zero, use sequential blues for rainfall and hatch unavailable regions. Give signs and text equivalents alongside color. Keep a fixed scale across months for each metric. Show the last observed date separately from the selected month. Below 768 px stack controls, map, summary and plots. Provide visible focus and a native region selector. Keep the synthetic banner visible on every demo page and mark every exported row.

Methods explains formulas, assumptions, holdout results and failure cases. Sources lists product versions, citations, license links, acquisition dates, time coverage and last successful refresh. Link each metric to its method and source.

### Geographic context and playback

The persistent globe renders an orthographic Earth on a local canvas. Drag horizontally, turn with arrow keys or center the southern India marker. Each marker selects a synthetic GeoJSON region, never a claim of observed coverage. Keep the release, selection and dates in the URL when moving between pages.

Explore plays an original eight-second silent underwater loop. Pause offscreen, honor reduced motion and provide explicit pause and full-screen controls. Methods renders a 0–16 m well gauge for this demo. Move the water surface down as depth increases. Blank the gauge on missing months. Play only recorded samples and label the observation dates. Sources must distinguish simulated data, illustrative media and the Earth base texture.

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

Use local preview as the default classroom delivery. Start with local polygons and no tile service. Precompute regional summaries so a page load never starts a bulk scientific job. Phase 2 may recompute a selected statistic locally on explicit request. Defer accounts, database, custom API, arbitrary polygon uploads and forecasting. Reconsider an API only when prebuilt region files cannot support measured demand.

### Data contract

Use URLs like `#/explore?release=demo-v1&region=r1&metric=tws&from=2020-01&to=2022-12&month=2021-03`. Validate parameters against the manifest and explain corrections. Keep a selected missing month visible.

- `data/current.json` identifies the default release. Resolve once per visit. Pin explicit links to their release.
- `data/<release>/manifest.json` lists schema version, demo flag, creation time, observation range, expected refresh, region IDs, metric definitions, units, baselines, sources, quality rules, file paths and hashes.
- `regions.geojson` contains simplified WGS84 polygons keyed by region ID. Use unsimplified boundaries for analysis.
- `series/<region>.json` contains ordered observations. Key each row by region, month and metric. For the two-basin demo load both small files so the map compares both values. For the pilot load only the selected region and use a separate map summary. Use identical contracts for fixtures and the pilot.

```json
{"region":"r1","month":"2021-03","metric":"tws","value":null,"unit":"mm","area_fraction":0,"well_count":null,"quality":"missing","source":"demo-grace"}
```

Allow finite values or null. Define quality as ok, missing, low_coverage or withheld. Only ok rows carry values. Preserve valid zeros. Export the filtered rows with release, demo flag, baseline and source IDs. Escape CSV fields and protect spreadsheet readers from formula text while retaining signed numbers.

## Phase 2 visual and processing design

**Planning status.** This section supersedes the Phase 1 camera and playback defaults for future implementation only. Tasks 2.00a–2.00g cover the visual prototype. Tasks 2.17a–2.17i connect it to the regional pilot. Preserve the existing synthetic release as a reproducible test case.

### What a student should experience

1. Enter deep space above a large curved Earth. The planet rises from the lower edge. The camera starts at its widest allowed view. Keep the selected basin above the horizon of the controls, with a thin line connecting its position to its reading.
2. Select a labeled basin. Ease the camera toward the point. Show month, source, coverage, unit and trend in the floating inspector. Keep the globe visible when opening a tool. Preserve selection across the film, local boundaries, gauge, charts and CSV.
3. Press **Play history** to watch the recorded months. Adjust speed, pause, step through a gap or scrub to a date. The legend explains what density means for the selected metric.
4. Press **Calculate** to inspect one result. Source symbols light up, pass through quality checks and converge on the selected point. Reveal the actual arithmetic beside the result. Provide a text-only path with the same evidence.
5. Close the calculation panel and return to the same point, date and zoom. A visitor can rotate to other parts of Earth. Only supported regions have selectable data.

### Camera contract · 2.00a–2.00e

Interpret “half face” as a crop of the projected circular Earth. At maximum zoom-out, at most half the disc is visible. This is a framing rule, not a geographic data boundary. Preserve the close framing on every route.

- Compute a safe map rectangle after reserving the header, timeline, inspector and open tool margins. In portrait reserve a dedicated map stage above the controls. For a stage of width W and height H, start with projected radius R = 0.90H and the globe center at (0.5W, H). Clip the lower half at the stage edge. Narrow screens may also crop the sides. Keep about 10% of H above the arc for space. Tune the arc for readability without exposing the lower half.
- Set zoom z = 1 on first entry. Proposed range is 1 to 3.5. Multiply R by z, with the projected center always on or below the lower edge. Zoom inward immediately. When zooming out, taper the last 15% of travel, snap to 1 and disable minus. Further outward input may briefly highlight the limit. Never shrink through it, even during spring animation, load, resize, projection changes or a low-quality fallback.
- Apply the same constraint to wheel, pinch, buttons, keyboard, reset, restored links and animation frames. Reject nonfinite values. Pinch and wheel affect the map only while interacting with it. Preserve ordinary scrolling in the inspector and browser accessibility zoom. Recenter returns to z = 1 and rotates toward the selected basin.
- Rotate Earth in longitude and latitude to aim the selected marker around the middle of the safe rectangle. Keep rotation independent of magnification. Before zooming, invert the projection at the focus point and rotate toward that geographic anchor as scale changes. Recompute near-side visibility, clipping, label offsets and hit targets together. If a point leaves view, offer **Return to basin**. Never pin a hidden marker to an unrelated coordinate.
- Zoom does not create scientific detail. When the source resolution is exhausted, offer the existing regional inset. Keep source footprint and basin boundaries visible. No inferred readings at arbitrary clicks.
- Test 100 repeated zoom-out inputs, reversing direction mid-gesture, wildly out-of-range links, reopening a panel while zooming and returning from fullscreen. Assert z stays in bounds and the camera center never rises above the lower clip edge. Capture minimum, intermediate and maximum frames at every target size.

### Deep-space rendering and water effects · 2.00d–2.00g, 2.17g–2.17h

Use one React-managed render surface for the Earth, atmospheric shell and point effects. Prefer Three.js with WebGL2, a textured sphere, instanced particles and a single animation clock. Keep the existing canvas renderer as a fallback using the same camera math and selection IDs. Load textures locally. Use distant faint stars, a nearer sparse layer, subtle blue atmospheric scattering, shadow falloff and restrained light bloom. Limit parallax to camera interaction. Keep labels and scientific numbers in accessible HTML above the scene.

Separate decorative space dust from measured signals by location, color and legend. Keep the existing water film illustrative. Attach metric effects to the selected basin or an enlarged local inset. Never present particle paths as measured subsurface velocity, actual transport between basins or a hydrological simulation.

| Selected signal | Visual mapping | Required annotation |
| --- | --- | --- |
| Total water storage anomaly | Local particle density follows absolute magnitude. Mint contraction indicates a positive anomaly, amber expansion a negative one. | Signed mm relative to the named baseline. This includes other water stores. |
| Rainfall | Falling particle density follows valid monthly accumulation. Use a constant descent speed. | mm/month, source period and completeness. Rain does not directly measure recharge. |
| Well depth | Move the gauge down for greater depth. For a change effect compare only eligible paired wells. More particles indicate a larger absolute change. | m below ground, paired count and comparison dates. Label rise or fall separately. |
| Coverage and uncertainty | Use a separate quality badge, hatch or uncertainty band. | Never encode confidence by changing the magnitude scale. |

For each metric, freeze a positive scale S in the release manifest, using the 95th percentile of eligible absolute values over a declared reference set shared by comparable regions. Use a documented positive fallback if the percentile is zero. Compute intensity as min(1, abs(value) / S) and particle count as round(tier budget × intensity). For well changes use earlier depth minus later depth on matched stations. Do not use absolute well depth as a proxy for groundwater volume. Avoid a composite water score. Only the active metric drives density.

- Show the legend, scale, saturation flag and original number even when clipping the effect. Never recompute S just because a user zooms or narrows the timeline. Keep density comparable by fixing the effect area in screen space at a given tier.
- Example with S = 40 mm and a 2,000-particle budget. A +10 mm anomaly emits 500 mint particles. A −30 mm anomaly emits 1,500 amber particles. +60 mm saturates at 2,000 and still reads +60 mm. A valid zero reads 0 mm with no signal particles. Missing, withheld or low-coverage records clear the effect and display a reason. Never bridge gaps or leave a previous month's flow visible.
- Ease valid-to-valid density transitions over roughly 300 ms. Keep numeric values tied to discrete dates. In reduced motion replace movement with a fixed intensity bar, signed text and a static horizon. A legend and text must carry the meaning without color or animation.

### Computation strategy · 2.17a–2.17f

**Use a hybrid model.** Python handles large source files before a classroom session. The browser animates validated historical results immediately. A dedicated TypeScript Web Worker performs small, reproducible calculations on request using approved local input summaries. No raw provider files, private well coordinates, cloud GPU or continuous backend are required for this design.

| Mode | What actually runs | Visible wording |
| --- | --- | --- |
| Play history | Read the validated release by basin and month, update visuals and charts. | Historical playback or Synthetic demo, plus observation date |
| Calculate | Run a selected eligible formula in the worker and verify it against the release reference answer. | Calculating locally, then Calculated locally with elapsed time |
| Show steps | Replay a completed trace with optional slow motion and pause. | Calculation replay or Cached result |
| Fresh provider observations | Outside the Phase 2 scope. Never imply real-time sensing from monthly files. | Show the source period and last successful build separately |

Keep the **data origin** badge separate from the **execution mode**. A calculation on synthetic inputs remains synthetic. Show both labels when appropriate. If only a final number is available, leave history enabled and explain why Calculate is unavailable. Never manufacture intermediate steps, wait times or progress percentages.

#### Release additions and real calculations

- Add an optional versioned effects and calculation section to the manifest. Record metric ID, units, reference period, scale, quality rule, method version, input file hash and allowed operations. Use small per-region input files keyed by release, basin, metric and month. Older releases still support playback. Fetch the input file only when requested and validate schema, hash and units before dispatch.
- For storage, subtract the frozen reference mean from the regional value in the same frame and units. For rainfall, sum complete daily regional totals only when this matches the pipeline's spatial weighting and mask policy. For wells, compute a median from permitted anonymized inputs only if publication is allowed. Otherwise use approved paired summary changes or disable that operation. Never reconstruct restricted raw data from a published result.
- Share tested reference cases between Python and TypeScript. Reject inconsistent dates, duplicate keys, mismatched units and failed eligibility rules. Compare full-precision results before rounding with a declared per-metric tolerance. Keep authoritative published values immutable. A mismatch clears the calculated overlay, displays a diagnostic and blocks that result from being labeled verified.
- Cache using release hash, method version, region, period, metric, baseline and relevant options. On a new selection, cancel the pending request, discard late events by request ID and clear obsolete particles. Keep the last confirmed release available during failures. On a cache hit identify the cached answer and allow an explicit rerun.

#### Animated calculation sequence

Use recognizable source symbols as interactive tokens. A satellite represents storage, a rain cloud represents accumulation and a well represents a depth reading. Only eligible inputs for the chosen formula travel toward the basin. A baseline or prior period appears as a separate reference token. Supporting context can remain visible without entering the equation.

1. The inspector opens an input tray with source, date, value and unit. The UI checks the manifest and highlights the selected point.
2. The worker reports actual stages through typed messages containing request ID, selection key, stage, completed count, known total if any, quality and elapsed time. Stage order is input validation → eligibility → calculation → reference check → result. Surface cancellation and failure as terminal states.
3. Draw one short luminous trail per accepted input. Rejected inputs stop with a visible reason. Each token can be inspected. The selected marker pulses once at completion, then displays the verified value and its density effect.
4. If the computation finishes faster than a frame, show the result immediately and offer replay. If the total is unknown, show the current stage only. Example arithmetic for a synthetic reference case is 135 mm − 120 mm = +15 mm. Show exactly the inputs used and make formula details keyboard accessible.
5. Export the same selected observation as the inspector with release, origin, method, period, units and quality. Keep visual-only values such as particle count out of scientific columns. Provide a separate trace download if permitted.

### Performance and acceptance · 2.17h–2.18

Start with a high-quality preset for Windows gaming laptops. Proposed budgets are 12,000 signal particles on high and 3,000 on balanced, with a static fallback. Target 60 fps at 1920 × 1080 on the measured reference device. Log median and 95th-percentile frame time, dropped frames, peak memory, worker elapsed time and selected quality tier for a repeatable 60-second walkthrough. These are targets, not benchmark results.

Load the globe first, then defer other media, high-resolution textures and worker inputs. Use instanced rendering, cap pixel ratio, pause offscreen work and release GPU resources on unmount. Reduce bloom, resolution and particle count if frame times stay high. Avoid repeated tier changes during comparisons. Recover on WebGL context loss without resetting the selected basin or data. On a machine without WebGL, preserve camera limits, point selection, playback and numeric results.

For the gate, use one approved basin and one reproducible synthetic scenario. Verify the same observation in the label, inspector, worker trace, chart, table and CSV. Test a cold run, replay, cache hit, disconnected session, missing month, invalid release and aborted run. Keep Phase 3 independent scientific validation and groundwater residual eligibility separate from these display and arithmetic checks.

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

**Delivery.** Build with the repository base path for GitHub Pages. Public hosting is optional and requires authorization. Use local private staging until authorized. Target under 1 MB compressed initial transfer and usable controls within three seconds on a documented mobile test profile. Lazy-load charts and map. Check keyboard navigation and WCAG AA contrast. Run monthly refreshes on a trusted machine with private inputs. Deploy a complete validated site artifact containing pinned releases. Retain prior artifacts for rollback. On failure keep the previous release, report the failed stage and show stale status after the expected refresh date. Test restoration before launch.
