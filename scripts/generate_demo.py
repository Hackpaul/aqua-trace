"""Build a reproducible fictional release using only the standard library."""
import hashlib
import json
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "web/public/data"
RELEASE = "demo-v1"
# Both fictional rings traverse the same divide in opposite directions.
DIVIDE = [[79, 12], [79.1, 12.18], [79.06, 12.32], [79.2, 12.47],
          [79.13, 12.58], [79.18, 12.74], [79.03, 12.8], [79, 13]]
BASINS = {
    "r1": ("Amber Bend", [
        *DIVIDE, [78.85, 13.03], [78.76, 13.14], [78.55, 13.08],
        [78.4, 13.16], [78.23, 12.99], [78.24, 12.86], [78.08, 12.81],
        [78.13, 12.69], [77.94, 12.51], [78.02, 12.4], [78, 12.26],
        [78.16, 12.18], [78.25, 12.05], [78.44, 12.12], [78.53, 12.01],
        [78.66, 12.05], [78.82, 11.92], [79, 12],
    ]),
    "r2": ("Reed Vale", [
        *reversed(DIVIDE), [79.17, 11.94], [79.24, 11.82], [79.48, 11.88],
        [79.53, 11.8], [79.7, 11.87], [79.83, 11.79], [79.91, 11.93],
        [80.06, 11.98], [80.01, 12.14], [80.15, 12.21], [80.13, 12.35],
        [80.32, 12.46], [80.18, 12.61], [80.21, 12.77], [80.06, 12.82],
        [79.95, 12.96], [79.79, 12.93], [79.65, 13.05], [79.51, 12.97],
        [79.4, 13.1], [79.24, 13.04], [79.13, 13.12], [79, 13],
    ]),
}
METRICS = {
    "tws": dict(name="Storage anomaly", unit="mm", baseline="Synthetic reference level"),
    "depth": dict(name="Well depth below ground", unit="m", baseline=None),
    "rainfall": dict(name="Monthly rainfall", unit="mm/month", baseline=None),
}


def observations(region, offset):
    seasonal = [0, -8, -17, -25, -30, -19, -3, 10, 24, 32, 23, 13]
    for t in range(36):
        year, month = divmod(t, 12)
        storage = seasonal[month] + offset * 7 - year * 2
        values = {
            "tws": None if t == 14 else storage,
            "depth": round(12 - storage / 20, 2) if month % 3 == 0 else None,
            "rainfall": [6,5,11,21,48,135,210,192,172,86,33,12][month] + offset * 5,
        }
        for metric, value in values.items():
            well = metric == "depth"
            yield dict(
                region=region, month=f"{2020+year}-{month+1:02}", metric=metric,
                unit=METRICS[metric]["unit"], value=value, source="demo",
                quality="missing" if value is None else "ok",
                area_fraction=None if well else int(value is not None),
                well_count=(8 if value is not None else 0) if well else None,
            )


def write(path, data):
    payload = (json.dumps(data, sort_keys=True, separators=(",", ":")) + "\n").encode()
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(payload)
    return hashlib.sha256(payload).hexdigest()


def generate(root=OUTPUT):
    folder = root / RELEASE
    features, files = [], {}
    for index, (region, (name, ring)) in enumerate(BASINS.items()):
        features.append(dict(type="Feature", id=region, properties=dict(name=name),
                             geometry=dict(type="Polygon", coordinates=[ring])))
        path = f"series/{region}.json"
        files[path] = write(folder / path, list(observations(region, index)))
    files["regions.geojson"] = write(folder / "regions.geojson",
                                     dict(type="FeatureCollection", features=features))
    write(folder / "manifest.json", dict(
        schema=1, release=RELEASE, demo=True, created="2023-01-01T00:00:00Z",
        start="2020-01", end="2022-12", refresh=None, regions=list(BASINS),
        metrics=METRICS, files=files,
        sources={"demo": "Synthetic signals and fictional boundaries for teaching only"},
        quality_rules="Quarterly well visits. Storage omitted in March 2021.",
    ))
    write(root / "current.json", dict(release=RELEASE))


if __name__ == "__main__":
    generate()
