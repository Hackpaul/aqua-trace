# AquaTrace for Windows

Explore fictional groundwater, storage and rainfall signals for two basins. This classroom demo uses synthetic data only.

## Start the demo

1. Install Node.js 22.12 or later in the 22.x series with npm 10 and Python 3.12–3.15 with the Python launcher. Restart your terminal after installation.
2. Extract the ZIP to a writable folder. If you already cloned the repository, use that folder.
3. Double-click **Start AquaTrace.cmd**. Allow time for the first online installation and build. The dashboard opens in your default browser.
4. Leave the console open during the demo. Press Ctrl+C there to stop the server.

The next run works offline with the same dependencies. No Git, GPU, cloud account or API key is required for the ZIP. If the browser stays closed, open the printed 127.0.0.1 address. Share the part starting with # to reproduce a selection on another running copy.

## Developer checks

Open PowerShell in the extracted folder.

```powershell
node --version
npm.cmd --version
py -3 --version
.\setup.ps1 -Check
```

Use `.\setup.ps1` for development and `.\setup.ps1 -Preview` for a production preview. If scripts are disabled, use the double-click launcher or `py -3 scripts/setup.py --check`. For a missing command, verify the installation and reopen PowerShell. If packages are damaged, run `npm.cmd ci` inside web and retry from the project root.

The proposed Windows CI workflow is in tests/demo-workflow.yml. A maintainer with workflow permission can move it to .github/workflows/demo.yml to activate it.

See the [checklist](AGENTS.md) and [architecture](ARCHITECTURE.md).

## Start on Earth

Pick **Amber Bend** or **Reed Vale** directly on the globe. Each coordinate is a representative point within a fictional polygon. The label shows the selected metric for the selected month. The numbers come from synthetic records for the whole basin. There are no global groundwater measurements in this build.

- Drag Earth or use its arrow keys to rotate. The target button returns to both basins. Click a metric to change both labels and the chart.
- Use Play, the slider or the arrows to move through time. Choose **Export CSV** to download the selected series, including gaps.
- **Basin details** opens Explore over Earth for the basin map, underwater film, date filters, charts, smoothing and table.
- **Methods** displays a well gauge. Play readings steps through recorded quarters. Unmeasured months have an empty gauge.
- **Sources** explains the units and visual credits. **Landscape** opens the river scene. Close a panel with × or Escape. The selected point and dates stay in the URL.
- The sparkle button reduces motion. On narrow screens scroll below the globe for the timeline and readings.

Earth texture from [NASA Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), via [three-globe](https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg). The site bundles a reduced WebP copy for offline use. The cutaway, river landscape and satellite are AI illustrations. The underwater film was rendered procedurally for this project.

## Classroom walkthrough

1. Pick Reed Vale on the globe, choose Storage anomaly and open Basin details.
2. Set January through May 2021 and move the timeline to March. Observe the break in storage and compare it with the well sampling dates.
3. Toggle the three-month mean. Open Methods to see how incomplete windows affect the signal.
4. Export CSV and compare the five rows with Observations. Switch to another metric to export that series.

[Desktop screenshot](tests/screenshots/1440.png) · [Mobile screenshot](tests/screenshots/390.png)
