import Ajv from "ajv";
import addFormats from "ajv-formats";
import manifestSchema from "../../contracts/manifest.schema.json";
import rowSchema from "../../contracts/observation.schema.json";
import type { FeatureCollection, Polygon } from "geojson";

export const metrics = ["tws", "depth", "rainfall"] as const;
export type Metric = (typeof metrics)[number];
export type Row = {
  region: string;
  month: string;
  metric: Metric;
  value: number | null;
  unit: string;
  quality: string;
  source: string;
  well_count: number | null;
  area_fraction: number | null;
};
type Manifest = {
  release: string;
  demo: boolean;
  start: string;
  end: string;
  regions: string[];
  metrics: Record<
    Metric,
    { name: string; unit: string; baseline: string | null }
  >;
  sources: Record<string, string>;
  files: Record<string, string>;
  created: string;
  quality_rules: string;
};
export type Release = {
  meta: Manifest;
  geo: FeatureCollection<Polygon, { name: string }>;
  rows: Row[];
  months: string[];
};
const ajv = addFormats(new Ajv());
const manifest = ajv.compile<Manifest>(manifestSchema);
const observation = ajv.compile<Row>(rowSchema);
const cache = new Map<string, unknown>();

async function read(path: string, signal: AbortSignal, hash?: string) {
  const key = path + hash;
  if (cache.has(key)) return cache.get(key);
  const response = await fetch("./data/" + path, { signal });
  if (!response.ok) throw Error("Could not open " + path);
  const bytes = await response.arrayBuffer();
  if (hash) {
    const digest = Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
      (n) => n.toString(16).padStart(2, "0"),
    ).join("");
    if (digest !== hash) throw Error("File checksum failed");
  }
  const value = JSON.parse(new TextDecoder().decode(bytes));
  if (hash) cache.set(key, value);
  return value;
}

export async function load(
  signal: AbortSignal,
  timeout = 8000,
): Promise<Release> {
  const stop = AbortSignal.any([signal, AbortSignal.timeout(timeout)]);
  const pointer = await read("current.json", stop);
  if (pointer?.release !== "demo-v1") throw Error("Unknown demo release");
  const base = "demo-v1/";
  const meta = await read(base + "manifest.json", stop);
  if (
    !manifest(meta) ||
    !meta.demo ||
    meta.release !== pointer.release ||
    metrics.some((m) => !meta.metrics[m]) ||
    meta.regions.length !== 2
  )
    throw Error("Invalid demo manifest");
  const file = (path: string) => {
    if (!meta.files[path]) throw Error("Missing release file");
    return read(base + path, stop, meta.files[path]);
  };
  // Both small series are required for the simultaneous map comparison.
  const geo = await file("regions.geojson");
  if (geo.type !== "FeatureCollection" || geo.features.length !== 2)
    throw Error("Invalid map");
  const months = Array.from({ length: 36 }, (_, i) =>
    new Date(Date.UTC(2020, i)).toISOString().slice(0, 7),
  );
  if (meta.start !== months[0] || meta.end !== months.at(-1))
    throw Error("Unexpected dates");
  const rows: Row[] = [];
  for (const region of meta.regions) {
    if (
      !geo.features.some(
        (f: GeoJSON.Feature) =>
          f.id === region &&
          f.geometry.type === "Polygon" &&
          f.properties?.name,
      )
    )
      throw Error("Missing basin");
    const series = await file("series/" + region + ".json");
    const seen = new Set();
    if (!Array.isArray(series) || series.length !== 108)
      throw Error("Incomplete series");
    for (const item of series) {
      if (
        !observation(item) ||
        item.region !== region ||
        !months.includes(item.month) ||
        !meta.sources[item.source] ||
        seen.has(item.month + item.metric)
      )
        throw Error("Invalid observation");
      seen.add(item.month + item.metric);
      rows.push(item);
    }
  }
  return { meta, geo, months, rows };
}

export function smooth(values: (number | null)[]) {
  return values.map((_, i) => {
    const win = values.slice(Math.max(0, i - 2), i + 1);
    return win.length === 3 && !win.includes(null)
      ? Number((win.reduce<number>((a, b) => a + Number(b), 0) / 3).toFixed(2))
      : null;
  });
}

export function csv(rows: Row[], meta: Manifest) {
  const escape = (v: unknown) => {
    let s = String(v ?? "");
    if (typeof v === "string" && /^[\s]*[=+@-]/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
  };
  return [
    "month,region,metric,value,unit,quality,source,release,demo,baseline,well_count,area_fraction",
    ...rows.map((r) =>
      [
        r.month,
        r.region,
        r.metric,
        r.value,
        r.unit,
        r.quality,
        r.source,
        meta.release,
        meta.demo,
        meta.metrics[r.metric].baseline,
        r.well_count,
        r.area_fraction,
      ]
        .map(escape)
        .join(","),
    ),
  ].join("\r\n");
}
