import { createRoot } from "react-dom/client";
import { useEffect, useState, useMemo } from "react";
import {
  HashRouter,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Waves,
  Play,
  Pause,
  X,
  ArrowRight,
  Crosshair,
  Sparkles,
  Download,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  ArrowDownToLine,
  Activity,
  MapPin,
  CalendarDays,
  Table2,
} from "lucide-react";
import {
  load,
  csv,
  metrics,
  type Release,
  type Metric,
  type Row,
} from "./data";
import { BasinMap, Chart, colors, names } from "./Visuals";
import "@fontsource-variable/inter/index.css";
import "./style.css";

import { Scene, Ticker, date, reduced } from "./Scene";
import { Globe, Current, Aquifer, SourceHero } from "./Atlas";
import "./atlas.css";
import { points } from "./points";
import "./workspace.css";
const icons = { tws: Waves, depth: ArrowDownToLine, rainfall: CloudRain };
function App() {
  const [attempt, retry] = useState(0);
  const [error, fail] = useState(false);
  const [data, set] = useState<Release>();
  useEffect(() => {
    const c = new AbortController();
    load(c.signal)
      .then(set)
      .catch(() => {
        if (!c.signal.aborted) fail(true);
      });
    return () => c.abort();
  }, [attempt]);
  return data ? (
    <Dashboard data={data} />
  ) : (
    <main className="message">
      <h1>AquaTrace</h1>
      {error ? (
        <div role="alert">
          Could not verify the demo files. Check your local server.{" "}
          <button
            onClick={() => {
              fail(false);
              retry(attempt + 1);
            }}
          >
            Retry
          </button>
        </div>
      ) : (
        <p>Loading the demo…</p>
      )}
    </main>
  );
}
function Dashboard({ data }: { data: Release }) {
  const { meta, months, geo, rows } = data;
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [notice, setNotice] = useState(false);
  const q = new URLSearchParams(search);
  const view = ["/overview", "/explore", "/methods", "/sources"].includes(
    pathname,
  )
    ? pathname
    : "/globe";
  const home = view === "/globe";
  const markers = useMemo(() => points(geo), [geo]);
  const [playing, setPlaying] = useState(false);
  const [still, setStill] = useState(reduced);
  useEffect(() => {
    const pref = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setStill(pref.matches);
      if (pref.matches) setPlaying(false);
    };
    pref.addEventListener("change", sync);
    return () => pref.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (view === "/methods" || view === "/sources") setPlaying(false);
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.fullscreenElement && !home)
        navigate("/globe" + search);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [view, home, navigate, search]);
  useEffect(() => {
    const stop = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, []);

  const region = meta.regions.find((r) => r === q.get("region")) ?? "r1";
  const metric = metrics.find((m) => m === q.get("metric")) ?? "tws";
  const from = months.find((m) => m === q.get("from")) ?? meta.start;
  const to = months.find((m) => m === q.get("to") && m >= from) ?? meta.end;
  const range = months.filter((m) => m >= from && m <= to);
  const month =
    range.find((m) => m === q.get("month")) ??
    (range.includes("2022-10") ? "2022-10" : to);
  const mean = q.get("mean") === "1";
  const params = {
    release: meta.release,
    region,
    metric,
    from,
    to,
    month,
    mean: mean ? "1" : "0",
  };
  const query = "?" + new URLSearchParams(params);
  const url = view + query;
  useEffect(() => {
    if (pathname + search !== url) {
      const actual = new URLSearchParams(search);
      const expected = new URLSearchParams(query);
      setNotice([...actual].some(([k, v]) => expected.get(k) !== v));
      navigate(url, { replace: true });
    }
  }, [url, pathname, search, navigate, query]);
  const changeMonth = (m: string, automatic = false) => {
    if (!automatic) setPlaying(false);
    navigate(view + "?" + new URLSearchParams({ ...params, month: m }), {
      replace: true,
    });
  };
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(
      () =>
        changeMonth(range[(range.indexOf(month) + 1) % range.length]!, true),
      1100,
    );
    return () => clearTimeout(timer);
  }, [playing, month, query]);
  const play = () => setPlaying((p) => !p);
  const update = (patch: Record<string, string>) => {
    setPlaying(false);
    setNotice(false);
    navigate(view + "?" + new URLSearchParams({ ...params, ...patch }));
  };
  const series = (m: Metric) =>
    rows
      .filter(
        (r) =>
          r.region === region &&
          r.metric === m &&
          r.month >= from &&
          r.month <= to,
      )
      .sort((a, b) => a.month.localeCompare(b.month));
  const selected = series(metric);
  const current = selected.find((r) => r.month === month)!;
  const basin = geo.features.find((f) => f.id === region)!.properties.name;
  const available = selected.filter((r) => r.value !== null);
  const prev = available.filter((r) => r.month < month).at(-1);
  const next = available.find((r) => r.month > month);
  const toggle = (
    <label className="toggle">
      <input
        type="checkbox"
        checked={mean}
        onChange={() => update({ mean: mean ? "0" : "1" })}
      />
      3-month mean
    </label>
  );
  const links = [
    ["/globe", "Globe"],
    ["/explore", "Explore"],
    ["/methods", "Methods"],
    ["/sources", "Sources"],
    ["/overview", "Landscape"],
  ] as const;
  const active = view;
  const go = (path: string) => navigate(path + query);
  const point = markers.find((p) => p.id === region)!;
  const format = (row: Row) =>
    row.value === null
      ? "No reading"
      : (row.value > 0 && row.metric === "tws" ? "+" : "") +
        row.value +
        " " +
        row.unit;
  const readings = markers.map((p) =>
    format(
      rows.find(
        (r) => r.region === p.id && r.metric === metric && r.month === month,
      )!,
    ),
  );
  const unit = meta.metrics[metric].unit;
  const exportLink = (
    <a
      className="export"
      download={region + "-" + metric + "-" + from + "-" + to + ".csv"}
      href={
        "data:text/csv;charset=utf-8," + encodeURIComponent(csv(selected, meta))
      }
    >
      <Download size={17} />
      Export CSV
    </a>
  );
  return (
    <>
      <div className={still ? "site still" : "site"}>
        <header className="globeBar">
          <div className="bar">
            <button className="brand" onClick={() => go("/globe")}>
              <Waves size={31} />
              AquaTrace
            </button>
            <nav>
              {links.map(([path, text]) => (
                <a
                  key={path}
                  href={"#" + path + query}
                  className={active === path ? "active" : ""}
                  aria-current={active === path ? "page" : undefined}
                  onClick={(e) => {
                    if (!e.ctrlKey && !e.metaKey) {
                      e.preventDefault();
                      go(path);
                    }
                  }}
                >
                  {text}
                </a>
              ))}
            </nav>
            <span className="badge">
              <i />
              Synthetic demo
            </span>
            <button
              className="motion"
              title={still ? "Enable motion" : "Reduce motion"}
              aria-label={still ? "Enable motion" : "Reduce motion"}
              aria-pressed={still}
              onClick={() => {
                setStill(!still);
                setPlaying(false);
              }}
            >
              <Sparkles size={17} />
            </button>
          </div>
        </header>
        <Globe
          still={still}
          points={markers}
          region={region}
          select={(region) => update({ region })}
          readings={readings}
          panel={!home}
        />
        {home ? (
          <main className="hub">
            <section className="inspector" aria-label="Selected basin">
              <div className="pointTitle">
                <Crosshair size={14} />
                Selected basin <span>{date(month)}</span>
              </div>
              <h1>{basin}</h1>
              <p className="coords">
                {point.lat.toFixed(2)}° N · {point.lon.toFixed(2)}° E{" "}
                <span>Simulated</span>
              </p>
              <div className="signalList">
                {metrics.map((m) => {
                  const record = series(m).find((r) => r.month === month)!;
                  const Icon = icons[m];
                  return (
                    <button
                      key={m}
                      aria-pressed={metric === m}
                      onClick={() => update({ metric: m })}
                    >
                      <Icon size={17} color={colors[m]} />
                      <span>{names[m]}</span>
                      <strong key={month + region}>{format(record)}</strong>
                    </button>
                  );
                })}
              </div>
              <div className="hubGraph">
                <div>
                  {names[metric]} ({unit}){" "}
                  <span>
                    {range.length} {range.length === 1 ? "month" : "months"}
                  </span>
                </div>
                <Chart
                  series={selected}
                  month={month}
                  mean={mean}
                  pick={changeMonth}
                />
              </div>
              <div className="inspectActions">
                <button onClick={() => go("/explore")}>
                  Basin details <ArrowRight size={17} />
                </button>
                {exportLink}
              </div>
            </section>
            <div className="timeDock">
              <Ticker
                months={range}
                row={current}
                change={changeMonth}
                playing={playing}
                play={play}
              />
            </div>
            {notice && (
              <p role="status">
                Unsupported filters were reset to the demo range.
              </p>
            )}
          </main>
        ) : (
          <div className={"drawer " + view.slice(1)} key={view}>
            <button
              className="dismiss"
              aria-label="Close panel"
              onClick={() => go("/globe")}
            >
              <X size={18} />
            </button>
            <main
              className={
                "wrap " + (view === "/explore" ? "workspace" : "document")
              }
            >
              {notice && (
                <p role="status">
                  Unsupported filters were reset to the available demo range.
                </p>
              )}
              {view === "/overview" ? (
                <Scene
                  months={range}
                  row={current}
                  basin={basin}
                  query={query}
                  still={still}
                  change={changeMonth}
                  explore={() => go("/explore")}
                  switchBasin={() =>
                    update({ region: region === "r1" ? "r2" : "r1" })
                  }
                  playing={playing}
                  play={play}
                />
              ) : view === "/explore" ? (
                <>
                  <Current still={still} globe={() => go("/globe")} />
                  <div className="heading">
                    <div>
                      <span className="eyebrow">Basin analysis</span>
                      <h2>Monthly signals</h2>
                    </div>
                    {exportLink}
                  </div>
                  <section className="filters" aria-label="Filters">
                    <label>
                      <MapPin size={16} />
                      Basin
                      <select
                        aria-label="Basin"
                        value={region}
                        onChange={(e) => update({ region: e.target.value })}
                      >
                        {geo.features.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.properties.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      <Activity size={16} />
                      Metric
                      <select
                        aria-label="Metric"
                        value={metric}
                        onChange={(e) => update({ metric: e.target.value })}
                      >
                        {metrics.map((m) => (
                          <option key={m} value={m}>
                            {names[m]}
                          </option>
                        ))}
                      </select>
                    </label>
                    {(["from", "to"] as const).map((key) => (
                      <label key={key}>
                        <CalendarDays size={16} />
                        {key === "from" ? "From" : "To"}
                        <select
                          aria-label={key === "from" ? "From" : "To"}
                          value={params[key]}
                          onChange={(e) => {
                            const value = e.target.value;
                            update({
                              [key]: value,
                              month:
                                (key === "from" && month < value) ||
                                (key === "to" && month > value)
                                  ? value
                                  : month,
                            });
                          }}
                        >
                          {months.map((m) => (
                            <option
                              key={m}
                              value={m}
                              disabled={key === "from" ? m > to : m < from}
                            >
                              {date(m)}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </section>
                  <div className="sectionline">
                    <h2>{basin}</h2>
                    <strong>{date(month)}</strong>
                  </div>
                  <div className="cards">
                    {metrics.map((m) => {
                      const list = series(m),
                        row = list.find((r) => r.month === month)!,
                        Icon = icons[m];
                      const last = list
                        .filter((r) => r.month <= month && r.value !== null)
                        .at(-1);
                      return (
                        <button
                          className="card"
                          key={m}
                          aria-pressed={metric === m}
                          onClick={() => update({ metric: m })}
                        >
                          <span className="title">
                            <Icon color={colors[m]} size={18} />
                            {names[m]}
                          </span>
                          <span key={region + month} className="number">
                            {row.value === null ? (
                              "Unavailable"
                            ) : (
                              <>
                                {row.value > 0 && m === "tws" ? "+" : ""}
                                {row.value} <small>{row.unit}</small>
                              </>
                            )}
                          </span>
                          <span className="sub">
                            {row.value === null
                              ? last
                                ? "Last observed " + date(last.month)
                                : "No earlier data in range"
                              : m === "depth"
                                ? row.well_count + " wells · below ground"
                                : m === "tws"
                                  ? "Relative to reference"
                                  : "Monthly total"}
                          </span>
                          {row.value !== null && (
                            <Chart
                              series={list}
                              mini
                              month={month}
                              mean={false}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="panels">
                    <section className="panel">
                      <div className="panelhead">
                        <h2>Basin map</h2>
                        <span>
                          {names[metric]} ({unit})
                        </span>
                      </div>
                      <BasinMap
                        data={data}
                        region={region}
                        metric={metric}
                        month={month}
                        select={(region) => update({ region })}
                      />
                      <div className="timeline">
                        <div>
                          <button
                            aria-label="Previous observation"
                            disabled={!prev}
                            onClick={() =>
                              prev && update({ month: prev.month })
                            }
                          >
                            <ChevronLeft size={18} />
                          </button>
                          <button
                            className="run"
                            aria-label={
                              playing
                                ? "Pause observations"
                                : "Play observations"
                            }
                            disabled={range.length === 1}
                            onClick={play}
                          >
                            {playing ? <Pause size={14} /> : <Play size={14} />}
                            <strong>{date(month)}</strong>
                          </button>
                          <button
                            aria-label="Next observation"
                            disabled={!next}
                            onClick={() =>
                              next && update({ month: next.month })
                            }
                          >
                            <ChevronRight size={18} />
                          </button>
                        </div>
                        <input
                          type="range"
                          aria-label="Month"
                          aria-valuetext={date(month)}
                          min="0"
                          max={range.length - 1}
                          value={range.indexOf(month)}
                          onChange={(e) =>
                            update({ month: range[Number(e.target.value)]! })
                          }
                        />
                        <div>
                          <span>{date(from)}</span>
                          <span>{date(to)}</span>
                        </div>
                      </div>
                    </section>
                    <section className="panel">
                      <div className="panelhead">
                        <h2>Monthly trends</h2>
                        {toggle}
                      </div>
                      {metrics.map((m) => (
                        <div className="graph" key={m}>
                          <b>
                            <i style={{ background: colors[m] }} />
                            {names[m]} ({meta.metrics[m].unit})
                          </b>
                          {m === "tws" && mean && (
                            <small> – – trailing mean</small>
                          )}
                          <Chart
                            series={series(m)}
                            month={month}
                            mean={mean}
                            pick={(month) => update({ month })}
                          />
                        </div>
                      ))}
                    </section>
                  </div>
                  <section className="panel records">
                    <div className="panelhead">
                      <h2>
                        <Table2 size={18} />
                        Observations
                      </h2>
                      <span>
                        {available.length} of {range.length} months available
                      </span>
                    </div>
                    <p>
                      {basin} · {names[metric]} · {date(month)} ·{" "}
                      {current.value === null
                        ? "Unavailable"
                        : current.value + " " + unit}{" "}
                      · <NavLink to={"/methods" + query}>Method</NavLink> ·{" "}
                      <NavLink to={"/sources" + query}>Source</NavLink>
                    </p>
                    <div
                      className="scroll"
                      tabIndex={0}
                      role="region"
                      aria-label="Monthly values"
                    >
                      <table>
                        <caption>
                          {names[metric]} in {unit} · CSV includes this metric
                          only
                        </caption>
                        <thead>
                          <tr>
                            <th>Month</th>
                            <th>Value ({unit})</th>
                            <th>Status</th>
                            <th>Coverage</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selected.map((r: Row) => (
                            <tr
                              key={r.month}
                              className={r.month === month ? "active" : ""}
                            >
                              <th scope="row">{r.month}</th>
                              <td>{r.value ?? "Unavailable"}</td>
                              <td>{r.quality}</td>
                              <td>
                                {r.area_fraction === null
                                  ? r.well_count + " wells"
                                  : r.area_fraction * 100 + "%"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              ) : view === "/methods" ? (
                <>
                  <Aquifer
                    basin={basin}
                    months={range}
                    depth={series("depth")}
                    month={month}
                    select={changeMonth}
                  />
                  <article>
                    <div className="eyebrow">Field guide · 01</div>
                    <h2>What the signals measure</h2>
                    <p>
                      Storage anomaly is the difference from a synthetic
                      reference level in millimetres of equivalent water. Total
                      storage includes water above and below ground. It cannot
                      identify groundwater depletion on its own.
                    </p>
                    <p>
                      Well depth measures metres below ground. A larger depth
                      means a lower water level. Here the generator uses 12 −
                      storage anomaly / 20 and samples quarterly. These
                      artificial well readings cannot independently validate
                      storage. Rainfall is a monthly total in mm, not a stored
                      volume.
                    </p>
                  </article>
                  <article>
                    <div className="eyebrow">Field guide · 02</div>
                    <h2>Signal processing lab</h2>
                    <p>
                      Average the selected month and two preceding months in the
                      displayed range. The dashed orange line smooths
                      fluctuations and can delay peaks. Any missing sample
                      breaks the window. CSV values stay raw.
                    </p>
                    {toggle}
                    <p>Storage anomaly (mm) · {basin}</p>
                    <Chart series={series("tws")} month={month} mean={mean} />
                    <p>
                      Try 3, 6, 9, missing, 12 mm. Only month three has a
                      complete window, giving (3 + 6 + 9) / 3 = 6 mm.
                    </p>
                    <NavLink to={"/explore" + query}>
                      Explore this selection
                    </NavLink>
                  </article>
                </>
              ) : (
                <>
                  <SourceHero />
                  <article className="dataSheet">
                    <div className="eyebrow">Data guide · Demo v1</div>
                    <h2>Fictional classroom data</h2>
                    <p>
                      {meta.sources.demo}. No satellite or field measurements
                      were imported. The opening landscape is an AI-generated
                      illustration and does not identify a real monitoring
                      location. All three metrics and both polygons come from
                      the repository’s scripts/generate_demo.py.
                    </p>
                    <p>
                      Release {meta.release} · {date(meta.start)} to{" "}
                      {date(meta.end)}. The release timestamp is fixed for
                      repeatability. No scheduled updates.
                    </p>
                    <div className="inventory">
                      {metrics.map((m) => (
                        <div key={m}>
                          <span>{names[m]}</span>
                          <span>{meta.metrics[m].unit}</span>
                          <span>{m === "depth" ? "Quarterly" : "Monthly"}</span>
                        </div>
                      ))}
                    </div>
                    <h2>Availability</h2>
                    <p>
                      {meta.quality_rules} Missing values are shown as gaps.
                      Zero is a valid reading. Select a metric to see the raw
                      monthly table and export it with its units, quality flags
                      and release.
                    </p>
                    <h2>Visual references</h2>
                    <p>
                      Earth uses{" "}
                      <a href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/">
                        NASA Blue Marble
                      </a>{" "}
                      imagery, via{" "}
                      <a href="https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg">
                        three-globe
                      </a>
                      . The map shows geographic context only. The mountain,
                      underground section and spacecraft are AI illustrations.
                      The water loop is a computer rendering.
                    </p>
                    <NavLink to={"/explore" + query}>
                      Back to explorer ↗
                    </NavLink>
                  </article>
                </>
              )}
              <footer>
                <span>AquaTrace · Synthetic demo</span>
                <button onClick={() => go("/globe")}>
                  Back to globe <ArrowRight size={16} />
                </button>
              </footer>
            </main>
          </div>
        )}
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <HashRouter>
    <App />
  </HashRouter>,
);
