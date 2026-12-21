import Ajv from "ajv";
import addFormats from "ajv-formats";
import { expect, test } from "vitest";
import manifest from "../../contracts/manifest.schema.json";
import observation from "../../contracts/observation.schema.json";

const ajv = addFormats(new Ajv());
const validRow = ajv.compile(observation);
const validManifest = ajv.compile(manifest);
const row = {
  region: "r1",
  month: "2020-01",
  metric: "tws",
  unit: "mm",
  value: 0,
  area_fraction: 1,
  well_count: null,
  quality: "ok",
  source: "demo",
};

test("observations enforce dates, metric units and explicit gaps", () => {
  expect(validRow(row)).toBe(true);
  expect(validRow({ ...row, quality: "missing", value: null })).toBe(true);
  for (const change of [
    { unit: "kg" },
    { unit: "m" },
    { month: "2020-13" },
    { month: "20-1" },
    { quality: "missing" },
    { value: null },
    { area_fraction: 2 },
  ]) {
    expect(validRow({ ...row, ...change })).toBe(false);
  }
});

test("release dates and declared units are validated", () => {
  const hash = "a".repeat(64);
  const tws = { name: "Storage", baseline: "Reference", unit: "mm" };
  const sample = {
    schema: 1,
    release: "demo",
    demo: true,
    created: "2023-01-01T00:00:00Z",
    start: "2020-01",
    end: "2022-12",
    refresh: null,
    regions: ["r1"],
    metrics: { tws },
    sources: { demo: "Synthetic" },
    quality_rules: "No gaps",
    files: { "regions.geojson": hash, "series/r1.json": hash },
  };
  expect(validManifest(sample)).toBe(true);
  for (const change of [
    { start: "2020-00" },
    { created: "2023-02-30T00:00:00Z" },
    { metrics: { tws: { ...tws, unit: "kg" } } },
  ]) {
    expect(validManifest({ ...sample, ...change })).toBe(false);
  }
});

import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import demo from "../public/data/demo-v1/manifest.json";

test("demo files match manifest hashes and contain complete monthly keys", () => {
  expect(validManifest(demo)).toBe(true);
  expect(demo.demo).toBe(true);
  for (const [file, hash] of Object.entries(demo.files)) {
    const data = readFileSync("public/data/demo-v1/" + file);
    expect(createHash("sha256").update(data).digest("hex")).toBe(hash);
    const parsed = JSON.parse(data.toString());
    if (file === "regions.geojson") {
      expect(parsed.features.map((f: { id: string }) => f.id)).toEqual([
        "r1",
        "r2",
      ]);
      for (const feature of parsed.features) {
        const ring = feature.geometry.coordinates[0];
        expect(feature.geometry.type).toBe("Polygon");
        expect(ring[0]).toEqual(ring.at(-1));
      }
      continue;
    }
    expect(parsed).toHaveLength(108);
    const keys = new Set();
    const storage = new Set();
    for (const item of parsed) {
      expect(validRow(item)).toBe(true);
      expect(file).toBe("series/" + item.region + ".json");
      expect(item.month >= demo.start && item.month <= demo.end).toBe(true);
      keys.add(item.month + item.metric);
      if (item.metric === "tws") storage.add(item.value);
    }
    expect(keys.size).toBe(108);
    expect(storage.has(null)).toBe(true);
    expect(storage.has(-8 + (file.includes("r2") ? 7 : 0))).toBe(true);
    if (file.includes("r1")) expect(storage.has(0)).toBe(true);
  }
});
