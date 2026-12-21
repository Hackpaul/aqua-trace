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

## Animated overview

Press Play beside the month, drag the timeline or use the arrow buttons. Click the floating basin reading to switch between Amber Bend and Reed Vale. Choose **Explore basins** to inspect the same month in the map, charts and table. Use the sparkle button to reduce motion. The illustrated river and moving particles are decorative. Only the synthetic demo records drive the values.

## Globe and groundwater views

- **Globe** lets you rotate Earth by dragging or using the arrow keys. Use the target button to recenter southern India. Select the demo marker to open the two fictional basins. There is no global groundwater dataset in this build.
- **Explore** includes a looping underwater film. Use the round buttons to pause or go full screen.
- **Methods** shows depth in metres below the ground. Use the month slider to see the quarterly gaps. Play readings skips missing months and loops through recorded quarters in the selected range.
- **Sources** explains the synthetic generator, sampling intervals and visual credits.

Earth texture from [NASA Blue Marble](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), via [three-globe](https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg). The site bundles a reduced WebP copy for offline use. The cutaway, river landscape and satellite are AI illustrations. The underwater film was rendered procedurally for this project.

## Classroom walkthrough

1. Select Reed Vale on the map or use the Basin dropdown. Choose Storage anomaly.
2. Set January through May 2021 and move the timeline to March. Observe the break in storage and compare it with the well sampling dates.
3. Toggle the three-month mean. Open Methods to see how incomplete windows affect the signal.
4. Export CSV and compare the five rows with Observations. Switch to another metric to export that series.

[Desktop screenshot](tests/screenshots/1440.png) · [Mobile screenshot](tests/screenshots/390.png)
