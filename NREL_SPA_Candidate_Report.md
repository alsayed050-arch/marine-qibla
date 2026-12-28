# MQ-VAL-001 — NREL SPA candidate cross-check

**Status:** Candidate comparison only; production unchanged.  
**Production baseline:** `f53edd29d2a709c78abf4082c7267e7d4c2abc3e`  
**Candidate:** `acamarata/nrel-spa` v2.2.0, core `lib/spa.js` (public repository default branch at test time).  
**Input matrix:** 300 event rows from the existing MQ-VAL-001 matrix (6 locations, 25 dates, sunrise and sunset).  
**Reference settings:** elevation 0 m; pressure 1013.25 mbar; temperature 15 °C; atmospheric refraction 0.5667°; ΔUT1 0 s; ΔT 69 s; timezone and longitude east-positive.

## Comparison method

The candidate's `spa_calculate` was executed directly from the fetched core source with `SPA_ZA_RTS`. The SPA local fractional hour was compared against the frozen app's local event clock, while preserving each event's UTC calendar-day shift. The app's `app_utc_day_shift` is used explicitly; the SPA shift is `floor((SPA local hour - UTC offset)/24)`. Both are compared on a common UTC-day timeline.

## Results

- Total event rows: 300
- Both app and SPA available: 284
- Availability disagreements: 2
- Unavailable in both: 14
- Comparable events with absolute difference > 1 minute: 44
- Maximum absolute difference: 17 minutes
- Mean absolute difference: 1.27 minutes

## Per-location summary

| Location | Rows | Comparable | >1 min | Max abs diff (min) | Mean abs diff (min) | Availability disagreements |
|---|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur | 50 | 50 | 0 | 1 | 0.44 | 0 |
| Cairo | 50 | 50 | 2 | 2 | 0.64 | 0 |
| Sydney | 50 | 50 | 6 | 2 | 0.76 | 0 |
| Tromso | 50 | 34 | 34 | 17 | 6.29 | 2 |
| Maritime_NE_dateline | 50 | 50 | 1 | 2 | 0.46 | 0 |
| Maritime_SE_dateline | 50 | 50 | 1 | 2 | 0.64 | 0 |

## Interpretation and limitations

- This is a comparison of the frozen app against an independently executed JavaScript port of NREL SPA, not a direct query to the official NREL calculator or USNO API.
- NREL describes SPA's solar zenith/azimuth uncertainty as ±0.0003°. This is not a blanket guarantee of sunrise/sunset clock-time accuracy at high latitudes. The official SPA calculator describes rise/set output as approximately ±30 seconds.
- **Code-level diagnosis for Tromsø, 15 Jan 2026:** the all-or-nothing `solarData()` guard hides every prayer/sun event if any required angle is unavailable. Isolating the event calculations showed that, for this specific input, the app's own simplified routine returns `riseH = null` (so sunrise and sunset are independently unavailable), while Fajr and other prayer angles can still be finite. NREL SPA returns sunrise and sunset. Therefore the immediate sunrise/sunset discrepancy is in the app's solar-angle/horizon-crossing calculation at high latitude, while the all-or-nothing guard is a separate UI/data-coupling defect that masks otherwise valid prayer values. Do not attribute this case solely to the Fajr angle.
- The global ±1-minute acceptance criterion is not met. Differences are concentrated at Tromsø, where shallow horizon crossings amplify small solar-altitude differences. Event-availability disagreements at Tromsø must be investigated separately from clock-time error.
- Fixed standard atmospheric assumptions do not reproduce actual sea-level pressure, temperature, humidity, refraction or horizon obstruction.
- Direct USNO API responses and raw NREL calculator exports were not retrieved. Do not call this a direct USNO/NOAA validation.
- No production source, prayer preset, or Design D file was changed.

## Next gates

1. Verify representative Tromsø cases against the official NREL SPA calculator and direct USNO outputs with identical inputs.
2. Inspect the current app's high-latitude event-existence test and calendar-day normalization.
3. Only after reference confirmation, prepare a separate production integration proposal and browser/offline tests.

## Isolated candidate-branch code patch (not production)

A separate candidate-only patch was committed to `index.html` to stop one unavailable solar angle from suppressing all other calculated values. The prayer renderer now displays each event independently and excludes unavailable prayer events from next-prayer selection; Ramadan countdown checks that the required Fajr/Maghrib value exists before using it. The service-worker cache name was bumped on this branch only.

A JavaScript syntax check passed. Isolated execution of the patched solar routine produced:

| Case | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha |
|---|---:|---:|---:|---:|---:|---:|
| Tromsø, 15 Jan 2026, UTC+1 | 06:15 | N/A | 11:55 | 12:02 | N/A | 17:19 |
| Tromsø, 15 Jun 2026, UTC+2 | N/A | N/A | 12:46 | 17:55 | N/A | N/A |
| Kuala Lumpur, 15 Jan 2026, UTC+8 | 06:09 | 07:23 | 13:24 | 16:46 | 19:21 | 20:30 |

Times above are the candidate routine's local clock values rounded to minutes. This confirms the patch preserves independently calculable prayer values instead of blanking the entire day. It does **not** repair Tromsø sunrise/sunset: those remain unavailable from the current simplified horizon-crossing calculation despite SPA returning them on 15 Jan. This patch is therefore a diagnostic/UI robustness improvement, not an approved solar-accuracy fix.

Candidate-only commits: `index.html` `0b58fed67d262b034076a4d6858710df85f63768`; `sw.js` `f7ac8d57954d66de1c22ac2d8b8a86ec727a19e5`. The subsequent report diagnosis correction is recorded in commit `55d09a27edabb4e624b80ace40502e02e3e97bc0`. Production `main/index.html` remains unchanged at blob SHA `73fa31083e9a3188a07d7fec72736cd5734115e7`.
