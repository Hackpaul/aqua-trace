import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import * as ec from "echarts/core";
import { LineChart, BarChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  MarkLineComponent,
} from "echarts/components";
import { SVGRenderer } from "echarts/renderers";
import { smooth, type Metric, type Release, type Row } from "./data";
ec.use([
  LineChart,
  BarChart,
  GridComponent,
  TooltipComponent,
  MarkLineComponent,
  SVGRenderer,
]);
export const colors = { tws: "#76efd7", depth: "#c1a5ff", rainfall: "#74bfff" };
export const names = {
  tws: "Storage anomaly",
  depth: "Well depth",
  rainfall: "Rainfall",
};
const scales = {
  tws: [
    [-15, "#db8951"],
    [0, "#f5cca1"],
    [30, "#93dbcd"],
    [Infinity, "#28ad9a"],
  ],
  depth: [
    [11, "#ded9ff"],
    [12, "#b7aaef"],
    [13, "#9382d7"],
    [Infinity, "#705bc0"],
  ],
  rainfall: [
    [30, "#d1e9ff"],
    [80, "#87c7f4"],
    [150, "#489cdc"],
    [Infinity, "#266eb2"],
  ],
} as const;
export function BasinMap({
  data,
  region,
  metric,
  month,
  select,
}: {
  data: Release;
  region: string;
  metric: Metric;
  month: string;
  select: (r: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const callback = useRef(select);
  useEffect(() => {
    callback.current = select;
  });
  useEffect(() => {
    const map = L.map(el.current!, {
      attributionControl: false,
      scrollWheelZoom: false,
      zoomSnap: 0.1,
      zoomControl: false,
      dragging: false,
      doubleClickZoom: false,
      touchZoom: false,
      keyboard: false,
    });
    const layer = L.geoJSON(data.geo, {
      onEachFeature(f, l) {
        const id = String(f.id);
        const v = data.rows.find(
          (r) => r.region === id && r.metric === metric && r.month === month,
        )!;
        const color =
          v.value === null
            ? "url(#missing)"
            : scales[metric].find(([end]) => v.value! < end)![1];
        const shape = l as L.Polygon;
        shape.setStyle({
          fillColor: color,
          fillOpacity: 0.88,
          color: id === region ? "#dcfff8" : "#407880",
          weight: id === region ? 3 : 2,
        });
        const label = document.createElement("button");
        label.className = "pin";
        label.textContent = f.properties.name;
        const text = document.createElement("strong");
        text.textContent =
          v.value === null ? "Unavailable" : v.value + " " + v.unit;
        label.appendChild(text);
        label.tabIndex = -1;
        label.onclick = () => callback.current(id);
        shape.bindTooltip(label, {
          permanent: true,
          direction: "center",
          className: "maplabel",
          interactive: true,
        });
        shape.on("click", () => callback.current(id));
      },
    }).addTo(map);
    const resize = () => {
      map.invalidateSize();
      map.fitBounds(layer.getBounds(), { padding: [25, 20] });
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el.current!);
    return () => {
      observer.disconnect();
      map.remove();
    };
  }, [data, region, metric, month]);
  const limits = scales[metric].slice(0, 3).map((s) => s[0]);
  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <pattern
            id="missing"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            <rect width="8" height="8" fill="#eee" />
            <path d="M0 8L8 0" stroke="#849698" />
          </pattern>
        </defs>
      </svg>
      <div className="map" ref={el} aria-label="Fictional basin map" />
      <div className="legend">
        {scales[metric].map(([limit, c], i) => (
          <span key={i}>
            <i style={{ background: c }} />
            {i === 0
              ? "<" + limit
              : i === 3
                ? "≥" + limits[2]
                : limits[i - 1] + "–" + limit}
          </span>
        ))}
        <span>
          <i className="missing" />
          No data
        </span>
      </div>
    </>
  );
}

export function Chart({
  series,
  month,
  mean,
  mini = false,
  pick,
}: {
  series: Row[];
  month: string;
  mean: boolean;
  mini?: boolean;
  pick?: (m: string) => void;
}) {
  const activeMonth = mini ? "" : month;
  const target = useRef<HTMLDivElement>(null);
  const metric = series[0]!.metric;
  const values = series.map((r) => r.value);
  const months = series.map((r) => r.month);
  const signature = JSON.stringify([months, values]);
  const cb = useRef(pick);
  useEffect(() => {
    cb.current = pick;
  });
  useEffect(() => {
    const [dates, points] = JSON.parse(signature) as [
      string[],
      (number | null)[],
    ];
    const chart = ec.init(target.current!, undefined, { renderer: "svg" });
    if (!mini && target.current?.closest(".graph")) {
      chart.group = "basin-trends";
      ec.connect(chart.group);
    }
    const color = colors[metric];
    const bars = metric === "rainfall";
    const dot = metric === "depth";
    const line = {
      name: names[metric],
      data: points,
      type: bars ? "bar" : "line",
      connectNulls: false,
      showSymbol: dot || points.length <= 6,
      symbol: "circle",
      symbolSize: mini ? 4 : 7,
      showAllSymbol: true,
      barMaxWidth: 24,
      itemStyle: { color, borderRadius: bars ? [3, 3, 0, 0] : 0 },
      lineStyle: { width: 2 },
      areaStyle:
        bars || dot
          ? undefined
          : {
              color: new ec.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: color + "40" },
                { offset: 1, color: color + "03" },
              ]),
            },
      markLine: mini
        ? undefined
        : {
            silent: true,
            symbol: "none",
            label: { show: false },
            lineStyle: { color: "#567280", type: "dashed" },
            data: [{ xAxis: activeMonth }],
          },
    };
    chart.setOption({
      animation:
        !matchMedia("(prefers-reduced-motion: reduce)").matches &&
        !target.current?.closest(".still"),
      animationDuration: mini ? 420 : 700,
      animationDurationUpdate: 250,
      animationEasing: "cubicOut",
      grid: {
        left: mini ? 4 : 42,
        right: mini ? 4 : 25,
        top: mini ? 4 : 10,
        bottom: mini ? 4 : 25,
      },
      tooltip: mini
        ? undefined
        : {
            trigger: "axis",
            renderMode: "richText",
            confine: true,
            backgroundColor: "#102e32",
            borderWidth: 0,
            textStyle: { color: "#f4fffb", fontSize: 12 },
            axisPointer: { lineStyle: { color: color, type: "solid" } },
          },
      xAxis: {
        show: !mini,
        type: "category",
        data: dates,
        boundaryGap: true,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: "#376065" } },
        axisLabel: {
          hideOverlap: true,
          color: "#a3bfc1",
          fontSize: 10,
          formatter: (s: string) => s.slice(5) + "/" + s.slice(2, 4),
        },
      },
      yAxis: {
        show: !mini,
        type: "value",
        scale: dot,
        splitNumber: 3,
        axisLabel: { color: "#a3bfc1", fontSize: 10 },
        splitLine: { lineStyle: { color: "#254248" } },
      },
      series:
        mean && metric === "tws" && !mini
          ? [
              line,
              {
                name: "3-month mean",
                type: "line",
                data: smooth(points),
                showSymbol: false,
                connectNulls: false,
                lineStyle: { color: "#ffc17e", type: "dashed" },
              },
            ]
          : [line],
    });
    chart.on("click", (e) => {
      if (dates[e.dataIndex]) cb.current?.(dates[e.dataIndex]!);
    });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(target.current!);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [signature, metric, mean, mini]);
  useEffect(() => {
    if (!mini && target.current)
      ec.getInstanceByDom(target.current)?.setOption({
        series: [{ markLine: { data: [{ xAxis: activeMonth }] } }],
      });
  }, [activeMonth, mini]);
  return (
    <div ref={target} className={mini ? "spark" : "plot"} aria-hidden="true" />
  );
}
