# AquaTrace

AquaTrace is a student project for exploring regional water storage, groundwater levels and rainfall. The first phase will build an interactive demo using synthetic data.

## Phase 1 prerequisites

| Tool | Supported version | Purpose |
| --- | --- | --- |
| Node.js | 22 LTS, from 22.12.0 up to but excluding 23 | Build and serve the website |
| npm | 10.x | Install the web dependencies |
| Python | CPython 3.12 through 3.15 | Run the planned setup and demo scripts using the standard library |

Install Git and the tools above, then open a new terminal so it picks up any PATH changes. Check the versions on each student's laptop.

```sh
git --version
node --version
npm --version
python3 --version
```

On Windows, use `py -3 --version` if `python3` is unavailable. If you have multiple Python versions, select one in the supported range.

Phase 2 will select a separate Python environment for scientific dependencies.

See the [task checklist](AGENTS.md) and [architecture guide](ARCHITECTURE.md).

## Run the classroom demo

Clone the Phase 1 branch with Git and enter its folder.

```sh
git clone -b phase1/01-runtime-versions https://github.com/Hackpaul/aqua-trace.git
cd aqua-trace
```

| Command | Windows PowerShell | macOS or Linux |
| --- | --- | --- |
| Install and launch | `.\setup.ps1` | `bash setup.sh` |
| Verify and build | `.\setup.ps1 -Check` | `bash setup.sh --check` |
| Local production preview | `.\setup.ps1 -Preview` | `bash setup.sh --preview` |

First run the check with internet access to install locked packages. Then disconnect and run preview on the same laptop. Open the printed 127.0.0.1 URL and stop with Ctrl+C. The link works on your own machine. Share the hash starting with # with teammates using another port. Use the same Git revision for comparisons.

After cloning, no accounts, API keys or GPU are needed for the demo. The two basins and all signals are fictional. Never use the results for water management.

If a command is missing, reopen the terminal and check the versions above. If PowerShell blocks scripts, run `py -3 scripts/setup.py --preview` directly. Use the printed URL if port 5173 is busy. After a dependency update, reconnect for one check. For damaged dependencies run `npm ci` inside web/ and retry. Back up edited demo files before restoring the tracked versions.

## GitHub Actions

A repository maintainer with workflow permission can move tests/demo-workflow.yml to .github/workflows/demo.yml and push it to activate the three-platform matrix.

## Classroom walkthrough

1. Select Reed Vale on the map or use the Basin dropdown. Choose Storage anomaly.
2. Set January through May 2021 and move the timeline to March. Observe the break in storage and compare it with the well sampling dates.
3. Toggle the three-month mean. Open Methods to see how incomplete windows affect the signal.
4. Export CSV and compare the five rows with Observations. Switch to another metric to export that series.

[Desktop screenshot](tests/screenshots/1440.png) · [Mobile screenshot](tests/screenshots/390.png)
