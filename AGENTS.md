# AquaTrace | Start here

**GitHub is the central workspace and source of truth.** Start here, then read [CONTEXT.md](CONTEXT.md) for the handoff and [ARCHITECTURE.md](ARCHITECTURE.md) for the relevant design. Use [Hackpaul/aqua-trace](https://github.com/Hackpaul/aqua-trace) for task history, branches, review, verification and handoffs. Local checkouts are working copies.

## Before starting

1. Check the remote, working tree and current branch. Preserve unrelated edits. Fetch origin and inspect the active GitHub PR, its base, latest commits, checks and review comments. Use the agreed open branch for in-progress work or updated main for merged work. Never assume a local copy or chat is current.
2. Reconcile the three documents with the GitHub diff. The first open line in the earliest unfinished phase is next unless the user specifies another scope. Work one line at a time. Keep IDs stable. Suffix IDs follow their parent in printed order.
3. Implement the whole line. Run its acceptance check and relevant regression tests. Inspect visible changes on desktop and mobile. Use a fresh Windows checkout for student installation sign-off.

## Mandatory after every task

**Update all three files after every task, every time, before starting the next task.** Apply this to each line within a batch, fixes, documentation work and blocked attempts. Never defer updates to the end of a phase.

| File | Required update |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Tick only verified work. Append ID, date, checks, outcome and evidence paths under Run log. Keep blocked work unchecked and record how to resume. Reopen invalidated items. |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Update relevant behavior, interfaces, constraints and decisions. Append a short dated impact entry with the task ID. If the design stayed the same, explicitly record that and what was verified. |
| [CONTEXT.md](CONTEXT.md) | Refresh current branch and PR status, last result, evidence, blockers, unfinished edits and exact next action. Replace stale directions. |

Commit the three updates with the task changes. Use the task ID and a stable evidence reference. Do not guess the hash of the commit being written. Push each task to its GitHub branch and update the active PR, or open a focused PR for a new workstream. Verify the remote head and report the PR link. If offline or denied, preserve the local commit and explicitly report the pending sync. Never mark a GitHub-dependent check complete without remote evidence. Keep credentials, raw restricted data and private paths out of commits.

At a phase gate, run the complete workflow from a clean checkout. Report evidence, limitations and the next ID. Stop unless the next phase was requested. Do not merge without authorization.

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

## Phase 2 — Regional pilot and interactive processing

### Globe camera and deep space

Read “Phase 2 visual and processing design” in ARCHITECTURE.md before starting. These are future tasks. Keep G1–G5 as historical evidence. Use demo fixtures for visual development and keep real-data acceptance separate.

- [ ] 2.00a Capture the existing globe at 1920 × 961, 1366 × 768 and 390 × 844. Record scene bounds, frame time and graphics capability on a Windows laptop.
- [ ] 2.00b Build the close Earth camera from the usable viewport. Verify the default frame shows at most the upper half of the projected disc, with the selected point and labels visible.
- [ ] 2.00c Route wheel, pinch, keyboard, toolbar, saved zoom, resize, panel transitions and recenter through one clamp. Test resistance at minimum, inward zoom, outward return and maximum zoom.
- [ ] 2.00d Add layered stars, atmospheric rim, curved horizon and restrained parallax. Test motion controls, foreground contrast and the local texture fallback.
- [ ] 2.00e Keep each marker attached to its projected coordinates during zoom and drag. Check close labels, far-side hiding, recenter and selection continuity in every panel.
- [ ] 2.00f Prototype particle density, storage sign, rainfall and well level using synthetic fixtures. Demonstrate the difference between a valid zero and a missing month with animation paused.
- [ ] 2.00g Verify full-screen and compact layouts on the target Windows device. Record camera bounds and screenshots before moving to provider data.

### Scientific pipeline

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
### Processing and playback inside the globe

- [ ] 2.17a Version the manifest extension for visual scales, permitted calculation inputs, method IDs and source periods. Validate it against valid, incomplete and legacy releases.
- [ ] 2.17b Precompute regional values, eligibility masks, fixed scales and reference answers in Python. Confirm identical results and hashes across two runs.
- [ ] 2.17c Add a dedicated browser worker for selected calculations. Compare anomaly, rainfall and depth examples with Python, including mismatched units, missing inputs and incomplete windows.
- [ ] 2.17d Bind the playback and calculation modes to a single selection. Show source, observation month, release date, processing mode and cache state. Verify a saved selection after reload.
- [ ] 2.17e Animate source symbols converging on the selected basin using real processing events. Show the input values, formula, quality check and result. Test fast, delayed, cached and failed runs.
- [ ] 2.17f Test rapid selection changes, cancellation, offline replay and stale responses. Verify every panel, marker and export agrees with the final selection.
- [ ] 2.17g Connect the GPU effects to the approved metric scales. Run the acceptance examples in the guide and confirm density never changes the underlying science or implies a local flow direction.
- [ ] 2.17h Profile 60 seconds of rotation, zoom, playback and calculation on Windows. Record frame times, memory, GPU, quality tier and worker latency. Verify fallback, reduced motion and graphics context recovery.
- [ ] 2.17i Demonstrate the complete path from half-globe entry through point selection, playback, a real browser calculation and CSV. Save a short recording and a numeric comparison for each mode, including gaps.
- [ ] 2.18 Gate — Rebuild the real pilot twice. Compare content hashes and trace one plotted value per provider to raw records. Record discrepancies before sign-off. Require 2.00a–2.00g and 2.17a–2.17i evidence. Synthetic footage alone cannot pass this gate.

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

### DOC-HANDOFF · 2026-12-21

- Added CONTEXT.md, GitHub-first task synchronization and the Phase 2 visual and computation plan. Documentation acceptance checks passed for the three-file diff, local links, Markdown fences, unique task IDs, unchanged prior states and 16 new open items. Verified the remote head and three-file list on [PR #4](https://github.com/Hackpaul/aqua-trace/pull/4) at 8986de3. No runtime changes. Next implementation item remains 1.06b.
