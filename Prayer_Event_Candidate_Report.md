# MQ-VAL-001 — Full prayer-event candidate cross-check (corrected)

**Branch:** `mq-val-001-nrel-spa-candidate`; candidate-only. Production `main` unchanged.  
**Matrix:** 150 location/date/offset cases × 5 presets × 6 events = 4500 rows. Six sites; 25 dates per site (2026 and 2028 monthly 15ths plus 2028-02-29).  
**Comparison:** frozen app equations versus SunCalc 2.1.x event solver. This is not an independent authority validation. Elevation 0 m; explicit per-row UTC offsets; local-noon date anchor. SunCalc rising crossings are used for Fajr; descending crossings for Isha and Asr.

## Results by method and event

| Method | Event | Comparable | >1 min | Max abs (min) | Mean abs (min) | Availability disagreements | Both N/A |
|---|---|---:|---:|---:|---:|---:|---:|
| Egypt | fajr | 138 | 21 | 5.38 | 0.63 | 0 | 12 |
| Egypt | sunrise | 142 | 27 | 7.00 | 0.879 | 2 | 6 |
| Egypt | dhuhr | 150 | 0 | 0.95 | 0.314 | 0 | 0 |
| Egypt | asr | 148 | 60 | 26.51 | 1.804 | 2 | 0 |
| Egypt | maghrib | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| Egypt | isha | 138 | 44 | 8.32 | 1.06 | 0 | 12 |
| MWL | fajr | 138 | 21 | 4.76 | 0.62 | 0 | 12 |
| MWL | sunrise | 142 | 27 | 7.00 | 0.879 | 2 | 6 |
| MWL | dhuhr | 150 | 0 | 0.95 | 0.314 | 0 | 0 |
| MWL | asr | 148 | 60 | 26.51 | 1.804 | 2 | 0 |
| MWL | maghrib | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| MWL | isha | 140 | 45 | 49.09 | 1.663 | 0 | 10 |
| UmmAlQura | fajr | 138 | 21 | 4.92 | 0.622 | 0 | 12 |
| UmmAlQura | sunrise | 142 | 27 | 7.00 | 0.879 | 2 | 6 |
| UmmAlQura | dhuhr | 150 | 0 | 0.95 | 0.314 | 0 | 0 |
| UmmAlQura | asr | 148 | 60 | 26.51 | 1.804 | 2 | 0 |
| UmmAlQura | maghrib | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| UmmAlQura | isha | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| Karachi | fajr | 138 | 21 | 4.76 | 0.62 | 0 | 12 |
| Karachi | sunrise | 142 | 27 | 7.00 | 0.879 | 2 | 6 |
| Karachi | dhuhr | 150 | 0 | 0.95 | 0.314 | 0 | 0 |
| Karachi | asr | 148 | 60 | 26.51 | 1.804 | 2 | 0 |
| Karachi | maghrib | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| Karachi | isha | 138 | 44 | 8.79 | 1.072 | 0 | 12 |
| JAKIM | fajr | 138 | 21 | 4.76 | 0.62 | 0 | 12 |
| JAKIM | sunrise | 142 | 27 | 7.00 | 0.879 | 2 | 6 |
| JAKIM | dhuhr | 150 | 0 | 0.95 | 0.314 | 0 | 0 |
| JAKIM | asr | 148 | 60 | 26.51 | 1.804 | 2 | 0 |
| JAKIM | maghrib | 142 | 47 | 17.51 | 1.44 | 2 | 6 |
| JAKIM | isha | 138 | 44 | 8.79 | 1.072 | 0 | 12 |

## Method and caveats

- Fajr uses each preset's existing depression angle; Isha uses its existing angle. Umm al-Qura Isha is sunset +90 minutes; its manual Ramadan adjustment (+30 minutes) is not date-aware and was not part of this matrix.
- Dhuhr is solar transit +2 minutes in both calculations. The difference reflects the two solar-noon calculations.
- Asr uses the app's Shafi'i factor-1 altitude equation and SunCalc's descending crossing. This is a solver comparison, not independent validation of the jurisprudential convention.
- Maghrib is sunset. Availability disagreements are counted separately; no unavailable event is converted to a fabricated time.
- Candidate-to-app comparisons cannot establish which engine is correct. Direct USNO raw outputs with matched assumptions remain required for the ±1-minute gate.
- No app source, prayer preset, Design D, or production branch was changed.

## Decision

Keep production frozen. Use these results only to localize discrepancies. Do not integrate the candidate until authoritative reference comparison, high-latitude/day-boundary tests, and offline browser tests pass.
