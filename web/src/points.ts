import type { Release } from "./data";
// Locate a point inside each simple demo polygon using the widest span
// intersected by the horizontal midline. Coordinates are [longitude, latitude].
export function points(geo: Release["geo"]) {
  return geo.features.map((feature) => {
    const ring = feature.geometry.coordinates[0]!;
    const ys = ring.map((p) => p[1]!);
    const lat = (Math.max(...ys) + Math.min(...ys)) / 2;
    const crossings: number[] = [];
    for (let i = 1; i < ring.length; i++) {
      const a = ring[i - 1]!,
        b = ring[i]!;
      if (a[1]! > lat !== b[1]! > lat)
        crossings.push(
          a[0]! + ((lat - a[1]!) * (b[0]! - a[0]!)) / (b[1]! - a[1]!),
        );
    }
    crossings.sort((a, b) => a - b);
    if (!crossings.length || crossings.length % 2)
      throw Error("Invalid demo basin boundary");
    let widest = -1,
      lon = 0;
    for (let j = 0; j < crossings.length; j += 2) {
      const left = crossings[j]!,
        right = crossings[j + 1]!;
      if (right - left > widest) {
        widest = right - left;
        lon = (left + right) / 2;
      }
    }
    return { id: String(feature.id), name: feature.properties.name, lat, lon };
  });
}
export type Point = ReturnType<typeof points>[number];
