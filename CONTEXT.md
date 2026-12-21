# AquaTrace | Resume here after AGENTS.md

**GitHub is the central workspace and source of truth.** Read [AGENTS.md](AGENTS.md) first, then this handoff, then [ARCHITECTURE.md](ARCHITECTURE.md). A new agent should be able to resume from the repository without the chat.

**After every task, every time, update all three files before the next task.** This includes each checklist line within a batch, fixes, documentation and blocked attempts. Update task evidence in AGENTS.md, design impact in ARCHITECTURE.md even if unchanged, and the current handoff here. Commit together, push to the working branch, verify the GitHub PR and report any unsynced work. Tick only tested, complete work. See AGENTS.md for the full rule.

## GitHub handoff · 2026-12-21

- Repository [Hackpaul/aqua-trace](https://github.com/Hackpaul/aqua-trace). Check the Git identity and use the Hackpaul account for authorized writes.
- At handoff, [draft PR #3](https://github.com/Hackpaul/aqua-trace/pull/3) carries the application on `phase1/01-runtime-versions` at `8d47161` into `main`. The last globe implementation commit is `360d845`. Main alone did not yet contain the app.
- [Documentation PR lookup](https://github.com/Hackpaul/aqua-trace/pulls?q=is%3Apr+head%3Adocs%2Fgithub-resume) for `docs/github-resume` targets the Phase 1 branch. It contains the pending Phase 2 plan and this handoff. Merge the documentation into the Phase 1 branch first so PR #3 includes it when merged. If #3 lands first, check the diff against main and retarget or recreate the documentation PR as needed. Do not merge without authorization.
- Last task **DOC-HANDOFF**. Added the resume file and three-file update rule. Preserved all existing checklist states and added 16 unchecked Phase 2 tasks. No application or dataset changes. The PR diff should contain only the three root Markdown files.

### Resume safely

Run these read-only checks from the checkout, then inspect the open PRs and checks on GitHub.

```powershell
git remote -v
git status --short --branch
git fetch origin
git branch -av
git log -5 --oneline --decorate
```

Preserve local changes. While the documentation PR is open, use its head to read the latest plan. After merging, follow the branch containing the merged work. Keep implementation commits out of the documentation-only PR. Reconcile any changed PR state with this snapshot before starting.

## Current product and evidence

AquaTrace is a Windows-first, local groundwater visualization project for third-year ECE students. Target zero required service cost. The Phase 1 globe uses a geographic Earth texture with two fictional basin points, Amber Bend and Reed Vale. The 216 synthetic records span 36 months and three metrics. They cannot establish real groundwater conditions.

- The globe drives regional readings, timeline, charts and CSV. Explore, Methods, Sources and Landscape open as panels. Controls cover rotation, zoom, playback, filters and reduced motion.
- The browser stack uses React, TypeScript, Vite, a canvas globe, Leaflet and ECharts. Python generates the deterministic demo. Key files are `web/src/main.tsx`, `web/src/Atlas.tsx`, `web/src/points.ts`, `web/src/data.ts`, `scripts/setup.py` and `scripts/generate_demo.py`.
- Last verified application evidence in the AGENTS.md run log covers a visible 1920 × 961 Linux desktop check, 390 and 1440 px browser checks, build, lint, 18 Playwright tests, 7 Vitest tests and 2 Python tests. See [screenshots](tests/screenshots/) and [browser tests](web/e2e/home.spec.ts). This evidence predates the documentation changes. Windows verification remains open.
- [README.md](README.md) contains installation instructions. On Windows use Node 22.12+ within 22.x, npm 10 and Python 3.12–3.15. Run `.\setup.ps1 -Check`, then double-click `Start AquaTrace.cmd`. Use the printed local URL. Do not assume an old server is running.

## Next action and blockers

1. **Next checklist item 1.06b.** Verify startup, automatic browser launch, the printed URL, offline preview, check mode and clean shutdown on a Windows laptop. Record Windows version, commit and result. The previous Linux browser session cannot satisfy this item.
2. **1.15** needs GitHub workflow write permission. Prior workflow creation was denied. [The Windows workflow template](tests/demo-workflow.yml) is inactive. Activate it at `.github/workflows/demo.yml` with authorized access and verify a successful Actions run.
3. **1.15a** needs Windows CI evidence and a second student's independent Windows checkout. Record both before sign-off.
4. **Phase 2 is planned only.** No Phase 2 implementation was requested during this handoff. When authorized, start with 2.00a, record the Windows performance baseline, then implement the half-disc zoom limit and deep-space effects. Continue in checklist order through the real regional pilot and the replay and calculation tasks. Preserve the distinction between historical playback, live local computation and fresh observations. Keep raw provider data and credentials private.

At this snapshot, 23 of 76 checklist items are checked. Recount from AGENTS.md after each task and refresh this handoff. Leave all historical evidence in the run log.
