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

The setup scripts and website are still pending. Phase 2 will select a separate Python environment for scientific dependencies.

See the [task checklist](AGENTS.md) and [architecture guide](ARCHITECTURE.md).
