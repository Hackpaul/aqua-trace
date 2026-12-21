# AquaTrace | Start here

Read this queue first. The first unchecked item in the earliest unfinished phase is next. Read the corresponding section of [ARCHITECTURE.md](ARCHITECTURE.md) before editing. Check Git status and preserve unrelated work.

1. Work one line at a time within the requested phase. Keep IDs stable.
2. Implement the whole line. Run its acceptance check and relevant regression tests. Inspect visible changes on desktop and mobile.
3. Only after success change that line to `[x]`. Append evidence under Run log in the same change (ID, date, command or manual check, result, artifact path). Never tick planned, partial, skipped or failing work.
4. If blocked, keep the box open and log the exact dependency and resume action. Retry that line first. Reopen affected lines if a regression invalidates evidence.
5. At each gate run the complete phase workflow from a clean checkout. Report evidence, limitations and next ID. Stop at the gate unless the next phase was requested. Update the guide when design decisions change.

Read the student laptop setup section of the guide for every phase. Run from a fresh clone without relying on the original developer’s machine. Suffix IDs belong immediately after their parent in the order printed.

## Phase 1 — Interactive demo

- [x] 1.01 Record supported Node and Python versions in README. Verify both locally.
- [x] 1.02 Create web, pipeline, contracts and tests directories with tracked entry points. Ignore secrets, caches, raw inputs and build outputs.
- [x] 1.03 Scaffold Vite, React and strict TypeScript. Commit npm lockfile and verify clean install and build.
- [x] 1.04 Configure ESLint, Vitest and Playwright. Run a page smoke test.
- [x] 1.05 Define manifest and observation JSON schemas. Test rejection of unknown units and malformed dates.
- [x] 1.06 Generate two fictional polygons and 36 months of deterministic demo data. Include a gap, zero and negative anomaly. Verify repeatable output.
- [x] 1.06a Implement shared setup and check modes. Test missing prerequisites, paths with spaces, a busy port and a second run that preserves local files.
- [ ] 1.06b Verify Start AquaTrace.cmd and setup.ps1 on Windows, including browser launch, printed local URL, clean shutdown and check mode.
- [x] 1.06c Write a student quickstart in README with clone commands, prerequisites, troubleshooting and offline preview. Verify the demo runs disconnected after installation.
- [x] 1.07 Implement release loading and runtime validation. Test invalid schema, timeout and retry.
- [x] 1.08 Build responsive navigation and persistent demo label. Verify direct links to all views.
- [x] 1.09 Render selectable regions and legend. Confirm keyboard selection matches map clicks.
- [x] 1.10 Synchronize region, metric and date controls with URL history. Test refresh, back and invalid ranges.
- [x] 1.11 Show value, period and availability. Check that zero survives and missing values display as unavailable.
- [x] 1.12 Draw aligned charts and accessible data table. Assert gaps remain open and axes show units.
- [x] 1.13 Export filtered CSV with provenance. Compare rows with the table.
- [x] 1.14 Add Methods and Sources views. Explain synthetic values and storage versus depth.
- [x] 1.14a Add the ECE smoothing demonstration. Test the guide’s five-sample example and confirm the raw CSV is unchanged.
- [ ] 1.15 Configure GitHub Actions to lint, type-check, test and build without credentials. Verify a passing run.
- [ ] 1.15a Run setup checks on a Windows CI runner. Verify a second student can start from a fresh Windows clone with no private config. Record OS and commit.
- [x] 1.16 Gate — Follow README from scratch. Select both regions, share a filtered URL and download matching data at 390 and 1440 px. Save screenshots.

### Globe-first revision requested before Phase 2

- [x] G1 Make the large interactive Earth the default view. Keep it mounted behind every tool and preserve previous deep links.
- [x] G2 Project a point for each demo basin from its polygon. Separate nearby labels, select by click or keyboard and verify that hidden points stay on the far side.
- [x] G3 Bind the selected region, month and metric to on-globe readings, timeline playback, linked charts and CSV. Test zero, gaps and changes of basin.
- [x] G4 Bring the local map, filters, records, river scene, film, well gauge, Methods and Sources into the globe workspace. Verify close, back and share behavior.
- [x] G5 Test desktop and mobile layouts, inspect the visible laptop view, save screenshots and update the Windows ZIP. Preserve pending native Windows and CI checks.

## Phase 2 — Regional pilot

- [ ] 2.01 Initialize uv project and lock scientific dependencies. Run pytest and Ruff in CI.
- [ ] 2.01a Add opt-in science setup to the Windows setup script. Verify isolated locked install, ignored data paths and a credential-free CPU fixture.
- [ ] 2.02 Inventory candidate products, usage rights, access, sample files, dates and spatial support. Document permitted outputs per provider.
- [ ] 2.03 Choose one supported Indian basin and versioned boundary. Validate geometry, attribution and overlapping observation dates.
- [ ] 2.04 Freeze pilot config with units, baseline, coverage rules, seasons, holdout and source versions. Test invalid settings.
- [ ] 2.05 Implement CLI and immutable input manifest. Test checksum failure, interrupted download and repeat import.
- [ ] 2.05a Show expected download size and available disk before real imports. Test cancellation and low disk without modifying existing data.
- [ ] 2.06 Decode GRACE and GRACE-FO NetCDF samples. Verify time bounds, scale, fill masks and equivalent water units against sample metadata.
- [ ] 2.07 Implement HDF5 variable mapping with h5py. Verify equivalent small NetCDF and HDF5 fixtures agree.
- [ ] 2.08 Parse CGWB records. Test duplicate visits, invalid coordinates, datum changes and missing depths.
- [ ] 2.09 Separate holdout wells before analysis. Assert no shared station IDs and restrict raw location access.
- [ ] 2.10 Decode IMD rainfall. Compare a complete monthly sum and incomplete month against hand calculations.
- [ ] 2.11 Normalize grids and calendars into chunked Zarr and visits into Parquet. Verify round-trip values and metadata.
- [ ] 2.12 Cache regional overlap weights. Test a partial cell, reversed latitude and masked coverage.
- [ ] 2.13 Aggregate each source independently. Check well counts and area fractions against a tiny reference case.
- [ ] 2.14 Join on region and month. Test mission gaps and sparse visits without interpolation.
- [ ] 2.15 Compute baseline anomalies and paired seasonal changes. Verify signs and insufficient coverage flags.
- [ ] 2.16 Package approved aggregates, geometry and metadata. Reject duplicate keys, restricted fields and missing citations.
- [ ] 2.17 Load the pilot in Explore. Verify separate demo and observed URLs, source labels and unavailable layers.
- [ ] 2.18 Gate — Rebuild the real pilot twice. Compare content hashes and trace one plotted value per provider to raw records. Record discrepancies before sign-off.

## Phase 3 — Scientific validation and release

- [ ] 3.01 Evaluate NASA land storage components for residual estimation. Verify layer thickness, units and missing stores in a component budget.
- [ ] 3.02 Evaluate ERA5 temperature as climate context. Record inclusion or justified exclusion with coverage and cost.
- [ ] 3.03 Implement residual eligibility checks. Test a known balance and suppression when a required component is absent.
- [ ] 3.04 Fit seasonal trends and uncertainty intervals. Recover a seeded slope and reject inadequate series.
- [ ] 3.05 Freeze evaluation settings and run held-out comparisons. Report paired counts, uncertainty and disagreements.
- [ ] 3.06 Publish validation results and caveats in Methods. Verify unsupported conclusions stay hidden in UI and export.
- [ ] 3.07 Benchmark serial and Dask runs on identical inputs. Record runtime, peak memory, throughput and numerical agreement.
- [ ] 3.07a Repeat the CPU fixture on two student laptops at the same revision. Compare results within guide tolerances and record hardware and timings separately.
- [ ] 3.08 Tune chunks and worker limits. Run an input larger than the memory budget and verify bounded execution.
- [ ] 3.09 Add a second eligible region. Confirm cached weights and results remain isolated by region and grid.
- [ ] 3.10 Audit keyboard flow, contrast, mobile layout, payload and loading time against guide targets.
- [ ] 3.11 Build a private local staging release. Scan public files for secrets, station identifiers and prohibited data.
- [ ] 3.12 Test failed refresh, stale data warning and rollback. Document operator commands in README.
- [ ] 3.13 Gate — Run full CI, reproduce validation and benchmark reports, launch the local release and test links, map, gaps and CSV offline. Record the classroom demo steps. If public hosting is requested and authorized, deploy and repeat the smoke test online.

## Run log

Append one entry per completed or blocked ID.

- 1.01 | 2026-12-21 | README.md | Local Linux version checks passed. `node --version` returned v22.23.4 (LTS), `npm --version` returned 10.9.9 and `python3 --version` returned CPython 3.15.3. Runtime range checks passed for this combination.
- 1.02 | 2026-12-21 | git ls-files confirmed four README entry points. git check-ignore matched secret, raw, cache and build samples in .gitignore.
- 1.03 | 2026-12-21 | web/package-lock.json verified with npm ci and npm run build (strict TypeScript + Vite).
- 1.04 | 2026-12-21 | web/ — npm ci, npm run lint, npm test, npm run build and npm run e2e passed. Inspected test-results/*/home.png at 390 and 1440 px.
- 1.05 | 2026-12-21 | contracts/*.schema.json passed web/src/contracts.test.ts including bad units and dates. npm test, build and lint passed.
- 1.06 | 2026-12-21 | python3 scripts/generate_demo.py twice, sha256sum -c matched all five web/public/data files. Clean npm ci, lint, four Vitest tests, build and two browser tests passed.
- 1.06a | 2026-12-21 | scripts/setup.py --check then --smoke passed from student lab with .env.local preserved. python3 -m unittest discover tests passed missing-tool and busy-port tests.
- 1.06c | 2026-12-21 | 5c44990 | README.md fresh clone, bash setup.sh --check and npm_config_offline=true bash setup.sh --preview. Loopback returned demo-v1 and Ctrl+C exited 0. Browser tests blocked nonlocal requests.
- 1.07 | 2026-12-21 | 5c44990 | web/src/data.test.ts rejected bad manifest and timeout. web/e2e/home.spec.ts recovered via Retry.
- 1.08 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts reloaded Explore, Methods and Sources. Inspected responsive header and synthetic label.
- 1.09 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts selected Reed Vale on map and Amber Bend by keyboard. Legend visible in tests/screenshots.
- 1.10 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts tested browser back, shared URL, reload, metric, invalid range and month navigation.
- 1.11 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts January 2020 displayed zero and March 2021 displayed Unavailable.
- 1.12 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts verified units, table and disconnected SVG segments at the storage gap.
- 1.13 | 2026-12-21 | 5c44990 | web/e2e/home.spec.ts matched each downloaded record to filtered table, including missing value and provenance.
- 1.14 | 2026-12-21 | 5c44990 | Inspected web/src/main.tsx explanations of storage, synthetic depth and sources. Both pages passed direct reload.
- 1.14a | 2026-12-21 | 5c44990 | web/src/data.test.ts verified the five-point example. web/e2e/home.spec.ts showed identical CSV before and after smoothing.
- 1.16 | 2026-12-21 | 5c44990 | Clean Linux GitHub clone, bash setup.sh --check and --smoke, python3 -m unittest discover tests (2), npm run lint, npm test (7), npm run e2e (8). Both basins, share URL and CSV passed at 390 and 1440 px. See tests/screenshots/390.png and 1440.png. Cross-platform verification still outstanding under 1.06b and 1.15a.

### Windows-only student setup

- 1.06b | The student launcher is Start AquaTrace.cmd. Test double-click startup, PowerShell check mode, the printed loopback URL and Ctrl+C on Windows. The earlier development machine results above are historical.
- 1.15 | A maintainer with workflow write access must move tests/demo-workflow.yml to .github/workflows/demo.yml and verify a passing Actions run.
- 1.15a | Record the Windows CI run and a second student's fresh Windows checkout with no private configuration. Record Windows version and commit.
- Screen check | Opened the desktop browser at 1920 × 961 on the connected Linux machine. Selected Reed Vale, toggled the three-month mean, visited Methods and returned to Amber Bend. Native Windows verification remains open.

### Animated overview regression check

- Verified the visible overview at 1920 × 961 on the connected development desktop. Playback advanced from October to November 2022. Selecting Reed Vale showed +26 mm in the explorer for November.
- The production build, lint, 7 unit tests, 2 Python tests and 12 browser checks passed. See tests/screenshots for 390 and 1440 px views. Keep the Windows checks above open.

### Site-wide visual verification

- Viewed the globe, video, dashboard, depth gauge and satellite scene in visible Chromium on the connected desktop at 1920 × 961. Observed the 1280 × 640 water video playing. Moving from October to November 2022 cleared the missing well reading.
- Both 390 and 1440 px walkthroughs passed including globe keyboard rotation, zoom, marker, video pause, fullscreen, depth playback and source guide. See tests/screenshots. Build, lint, 14 Playwright tests, 7 Vitest tests and 2 setup tests passed. This is still a synthetic classroom demo.

### Globe-first revision | 360d845

- G1 | 2026-12-21 | npm run e2e verified default Earth and persisted canvas identity while opening Explore. Existing tool links still work.
- G2 | 2026-12-21 | web/src/points.ts and web/e2e/home.spec.ts. Point selection by label and Enter, hidden hemisphere after five east turns and center recovery passed at both widths.
- G3 | 2026-12-21 | npm run e2e verified October Reed Vale well depth 10.25 m in CSV, November gap, January 2020 zero and playback. Compared both exports.
- G4 | 2026-12-21 | All tool walkthroughs passed including video, Methods, Sources, Landscape, close, refresh and Back. Inspected the same tools on the connected desktop.
- G5 | 2026-12-21 | Visible Chromium at 1920 × 961. See tests/screenshots for 390 and 1440 px checks. Lint, build, 18 Playwright, 7 Vitest and 2 Python tests passed. git archive and python3 -m zipfile -t verified the Windows source ZIP. Native Windows and workflow checks remain pending.
