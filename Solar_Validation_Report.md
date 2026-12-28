# Solar Validation Report — MQ-VAL-001

**Status:** Executed independent offline algorithmic cross-check; not an official certification.  
**Tested repository HEAD:** `f53edd29d2a709c78abf4082c7267e7d4c2abc3e`  
**Tested `index.html` blob:** `73fa31083e9a3188a07d7fec72736cd5734115e7`  
**Tested solar routine:** current `solarData()`; no code changes made before or during testing.

## Scope

Six sites were tested on the 15th of every month in 2026 and 2028, plus 29 February 2028: 25 dates × 6 sites × 2 events = 300 event rows.

| Site | Latitude | Longitude | Local time basis |
|---|---:|---:|---|
| Kuala Lumpur | 3.1410° N | 101.6870° E | UTC+8 |
| Cairo | 30.0440° N | 31.2360° E | UTC+2 |
| Sydney | 33.8688° S | 151.2093° E | UTC+10/+11 (seasonal DST assumption) |
| Tromsø | 69.6492° N | 18.9553° E | UTC+1/+2 (seasonal DST assumption) |
| Maritime NE dateline | 10.0000° N | 179.5000° E | UTC+12 |
| Maritime SE dateline | 25.0000° S | 179.5000° W | UTC−12 |

The maritime points straddle the international date line. CSV records preserve UTC day shifts so a wrapped clock value is not mistaken for the correct calendar date.

## Reference method and assumptions

The independent reference is a separately implemented Meeus solar-coordinate solver: apparent solar longitude, corrected obliquity, declination and equation of time are recomputed at the event time; sunrise and sunset are iteratively solved for apparent solar-centre altitude −0.833°. This is independent of the app's compact day-of-year Fourier approximation and uses the standard combined solar-radius/refraction convention described in NOAA GML documentation.

Matched assumptions:
- Observer elevation 0 m; no horizon dip from bridge/deck height.
- Apparent solar-centre altitude threshold −0.833°.
- Same coordinates, local calendar date and stated civil UTC offset.
- Standard fixed refraction only; no weather-specific pressure/temperature adjustment.
- No terrain, ship structure, wave horizon or obstruction model.

**Reference limitation:** this is an offline independent calculation using Meeus-style solar coordinates and NOAA GML's documented sunrise convention. It is not a downloaded NOAA calculator export or live USNO API response. Direct service-output verification remains an additional validation layer. NOAA notes its own calculator is theoretically accurate to about one minute within ±72° latitude and less accurate beyond that.

## Results

| Site | Comparable events | >1 min absolute difference | Within ±1 min | Min signed diff | Max signed diff | Both unavailable | Availability disagreement |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur | 50 | 0 | 100.0% | -0.81 | 0.66 | 0 | 0 |
| Cairo | 50 | 13 | 74.0% | -1.45 | 1.61 | 0 | 0 |
| Sydney | 50 | 8 | 84.0% | -1.40 | 1.66 | 0 | 0 |
| Tromso | 34 | 34 | 0.0% | -17.49 | 8.61 | 12 | 4 |
| Maritime_NE_dateline | 50 | 0 | 100.0% | -0.81 | 0.63 | 0 | 0 |
| Maritime_SE_dateline | 50 | 20 | 60.0% | -1.46 | 2.31 | 0 | 0 |

Signed difference = app minus independent reference; negative means the app event is earlier.

## High-latitude findings

Tromsø has event-existence disagreements in January 2026 and January 2028: the app reports no sunrise/sunset while the independent solver finds both. On 15 June, 15 July and 15 December in both tested years, both solvers report no sunrise/sunset. The comparable Tromsø events show large discrepancies; see the CSV for every event and signed difference. No polar-day or polar-night times have been fabricated.

Near the seasonal threshold, a small declination difference can change whether the −0.833° altitude is crossed. The current single-declination-per-day approximation is not robust enough for Tromsø.

## Leap-year and date-boundary checks

- The tested code uses 366 days in leap years and 365 otherwise.
- 29 February 2028 was explicitly tested at all six sites.
- Both sides of the date line were included with UTC+12 and UTC−12.
- CSV contains UTC day shifts for both app and reference events. UI clock wrapping must not discard the adjacent-day relationship.

## Acceptance decision

**The global ±1-minute target is not met.** See the per-location table and row-level CSV. The low-latitude results vary by location; Tromsø fails materially and has event-availability disagreements. These are algorithm-to-algorithm results, not observed shipboard sunrise under variable atmosphere and sea horizon.

## Recommendation

1. Do not certify the current solar routine against ±1 minute.
2. Keep production code frozen until a separately reviewed replacement is ready.
3. Evaluate a full Meeus or NREL SPA implementation with event-time iteration, explicit polar classification and date-aware UTC/local output.
4. Preserve unavailable results when the apparent-sun threshold is not crossed.
5. Rerun this frozen matrix and obtain direct USNO/NOAA service outputs where accessible before release.

## References

- NOAA GML Solar Calculation Details: https://gml.noaa.gov/grad/solcalc/calcdetails.html
- NOAA GML Solar Equations: https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF
- USNO Rise/Set/Transit API documentation: https://aa.usno.navy.mil/data/api
- NREL Solar Position Algorithm (SPA): https://docs.nlr.gov/docs/fy08osti/34302.pdf

**Conclusion:** the current compact algorithm is not validated to the global ±1-minute marine target.
