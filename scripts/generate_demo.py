"""Build a reproducible fictional release using only the standard library."""
import hashlib
import json
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "web/public/data"
RELEASE = "demo-v1"
BASINS = {
    "r1": ("Amber Bend", [[78,12],[79,12],[79.2,12.6],[79,13],[78.3,13.1],[78,12]]),
    "r2": ("Reed Vale", [[79,12],[80,11.8],[80.3,12.7],[79,13],[79.2,12.6],[79,12]]),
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
