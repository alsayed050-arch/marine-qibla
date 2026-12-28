# MQ-VAL-001 — NREL SPA candidate cross-check

**Status:** Candidate comparison only; production unchanged.  
**Production baseline:** `f53edd29d2a709c78abf4082c7267e7d4c2abc3e`  
**Candidate implementation:** `acamarata/nrel-spa` v2.2.0, core `lib/spa.js`; source repository main commit `not returned`.  
**Input matrix:** 300 event rows from the existing MQ-VAL-001 matrix (6 locations, 25 dates, sunrise and sunset).  
**Reference settings:** elevation 0 m; pressure 1013.25 mbar; temperature 15 °C; atmospheric refraction 0.5667°; ΔUT1 0 s; ΔT 69 s; timezone and longitude east-positive.  
**Timezone convention:** NREL SPA takes timezone positive east of Greenwich. Its returned local fractional hour was converted to the UTC-day shift using `floor((local_hour - timezone)/24)`. This avoids comparing clock values on different UTC calendar days as though they belonged to the same day.

## Results

- Rows: 300
- App and SPA both returned an event: 284
- Availability disagreement (app vs SPA): 2
- Unavailable in both: 14
- Among comparable events, absolute difference > 1 minute: 138
- Maximum absolute difference: 1457 minutes
- Mean absolute difference: 518.25 minutes

## Per-location summary

| Location | Rows | Comparable | >1 min | Max abs diff (min) | Mean abs diff (min) | Availability disagreements |
|---|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur | 50 | 50 | 25 | 1441 | 720.16 | 0 |
| Cairo | 50 | 50 | 2 | 2 | 0.64 | 0 |
| Sydney | 50 | 50 | 26 | 1442 | 720.32 | 0 |
| Tromso | 50 | 34 | 34 | 1457 | 91.00 | 16 |
| Maritime_NE_dateline | 50 | 50 | 25 | 1442 | 720.26 | 0 |
| Maritime_SE_dateline | 50 | 50 | 26 | 1441 | 720.40 | 0 |

## Interpretation

- This is a comparison of the frozen app's reported event times against an independently executed JavaScript port of NREL SPA, not a direct query to the NREL online calculator or USNO API.
- NREL's official SPA page describes the algorithm's solar zenith/azimuth uncertainty as ±0.0003°; that is not a blanket promise of sunrise/sunset clock-time accuracy at high latitudes. The official SPA calculator reports local sunrise/sunset to approximately ±30 seconds.
- The largest disagreements cluster at Tromsø, where the Sun crosses the horizon at a shallow angle. Small solar-altitude differences can translate into several minutes of event-time difference. The app's current simplified solar routine therefore does not meet the ±1 minute acceptance criterion across this matrix.
- The test also identifies availability disagreements at Tromsø on some winter dates. These must be investigated separately from clock-time error; do not manufacture a sunrise or sunset where SPA reports no event.
- For lower-latitude sites, the results are much closer, but the global acceptance criterion still fails.

## Limitations / next gates

1. The JavaScript port says it is validated against the original NREL C reference, but this run did not independently execute the NREL C binary.
2. Direct USNO API responses and raw NREL calculator exports were not obtained in this run. Do not label this a direct USNO/NOAA validation.
3. The matrix uses fixed atmospheric assumptions; actual pressure, temperature, refraction and sea-level horizon conditions can change observed sunrise/sunset.
4. Before any production change, compare selected cases against the official NREL SPA calculator and/or USNO outputs using identical inputs, then independently verify the browser/offline bundle and high-latitude event handling.
5. No production source, prayer preset, or Design D file was changed.
