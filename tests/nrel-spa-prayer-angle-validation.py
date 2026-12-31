#!/usr/bin/env python3
"""Independent Fajr/Isha event check using pvlib's NREL SPA implementation.

The USNO CelNav endpoint omits solar positions below -12 deg, so it cannot
validate the -17 to -19.5 deg prayer-angle crossings. This test uses pvlib's
independent NREL SPA implementation and geometric elevation (no refraction).
"""
import csv
import json
import math
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from pvlib.solarposition import spa_python

ROOT = Path(".")
refs = json.loads((ROOT / "USNO_Reference_Results.json").read_text())
with (ROOT / "Candidate_Integrated_SolarData.csv").open(newline="") as f:
    rows = list(csv.DictReader(f))

methods = {
    "Egypt": {"fajr": 19.5, "isha": 17.5},
    "MWL": {"fajr": 18.0, "isha": 17.0},
    "UmmAlQura": {"fajr": 18.5, "isha": None},
    "Karachi": {"fajr": 18.0, "isha": 18.0},
    "JAKIM": {"fajr": 18.0, "isha": 18.0},
}
dates = {"2026-01-15", "2026-03-15", "2026-06-15", "2026-09-15", "2026-12-15"}
selected = [r for r in refs if r["date"] in dates]
app_map = {(r["location"], r["date"], r["method"], r["event"]): r for r in rows}
tasks = {}
for ref in selected:
    for method, angles in methods.items():
        for event in ("fajr", "isha"):
            angle = angles[event]
            if angle is None:
                continue
            app = app_map.get((ref["location"], ref["date"], method, event))
            if not app or app["local_minutes"] == "":
                continue
            key = (ref["location"], ref["date"], event, angle)
            task = tasks.setdefault(key, {
                "ref": ref, "event": event, "angle": angle,
                "app_minutes": float(app["local_minutes"]), "methods": []
            })
            task["methods"].append(method)

def altitude(epoch_ms, lat, lon):
    instant = pd.DatetimeIndex([pd.Timestamp(epoch_ms, unit="ms", tz="UTC")])
    # pvlib spa_python returns geometric elevation in 'elevation'.
    return float(spa_python(instant, lat, lon, altitude=0, pressure=101325,
                            temperature=12, delta_t=67.0)["elevation"].iloc[0])

results, failures = [], []
for task in tasks.values():
    ref, event, angle = task["ref"], task["event"], task["angle"]
    target = -angle
    utc_guess = (pd.Timestamp(ref["date"], tz="UTC").timestamp() * 1000
                 + (task["app_minutes"] - float(ref["tz"]) * 60) * 60000)
    lo, hi = utc_guess - 20 * 60000, utc_guess + 20 * 60000
    before = altitude(lo, float(ref["lat"]), float(ref["lon"]))
    after = altitude(hi, float(ref["lat"]), float(ref["lon"]))
    rising = event == "fajr"
    bracketed = (before < target <= after) if rising else (before >= target > after)
    base = {
        "location": ref["location"], "date": ref["date"], "event": event,
        "angle_deg": angle, "methods": ";".join(task["methods"]),
        "app_local_minutes": round(task["app_minutes"], 4),
        "before_altitude_deg": round(before, 6),
        "after_altitude_deg": round(after, 6),
    }
    if not bracketed:
        row = {**base, "status": "no_spa_crossing_in_40min_bracket"}
        results.append(row); failures.append(row); continue
    for _ in range(24):
        mid = (lo + hi) / 2
        alt = altitude(mid, float(ref["lat"]), float(ref["lon"]))
        if (alt < target) == rising:
            lo = mid
        else:
            hi = mid
    root = (lo + hi) / 2
    utc_midnight = pd.Timestamp(ref["date"], tz="UTC").timestamp() * 1000
    local_minutes = (root - utc_midnight) / 60000 + float(ref["tz"]) * 60
    diff = task["app_minutes"] - local_minutes
    row = {**base, "status": "compared",
           "spa_local_minutes": round(local_minutes, 4),
           "signed_difference_min": round(diff, 3),
           "abs_difference_min": round(abs(diff), 3)}
    results.append(row)
    if abs(diff) > 1:
        failures.append(row)

summary = {"reference": "pvlib NREL SPA (spa_python), geometric solar elevation",
           "selected_location_date_cases": len(selected),
           "unique_angle_event_checks": len(results), "byEvent": {},
           "failures": failures}
for event in ("fajr", "isha"):
    compared = [r for r in results if r["event"] == event and r["status"] == "compared"]
    summary["byEvent"][event] = {
        "cases": len(compared),
        "over_1_min": sum(r["abs_difference_min"] > 1 for r in compared),
        "max_abs_min": max((r["abs_difference_min"] for r in compared), default=None),
        "mean_abs_min": round(sum(r["abs_difference_min"] for r in compared) / len(compared), 3) if compared else None,
    }
keys = list(dict.fromkeys(k for row in results for k in row))
with (ROOT / "SPA_Prayer_Angle_Detail.csv").open("w", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=keys); writer.writeheader(); writer.writerows(results)
(ROOT / "SPA_Prayer_Angle_Summary.json").write_text(json.dumps(summary, indent=2) + "\n")
print(json.dumps(summary, indent=2))
if len(selected) != 30 or not results or failures:
    raise SystemExit(1)
