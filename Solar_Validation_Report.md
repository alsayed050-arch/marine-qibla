# Solar Validation Report — MQ-VAL-001

**Status:** Executed as an independent offline cross-check; not an official certification.  
**Tested repository HEAD:** `f53edd29d2a709c78abf4082c7267e7d4c2abc3e`  
**Tested `index.html` blob:** `73fa31083e9a3188a07d7fec72736cd5734115e7`  
**Tested solar routine:** current `solarData()` implementation; no code changes made before or during these tests.

## Scope and sample design

Six sites were tested on the 15th of every month in 2026 and 2028, plus 29 February 2028: 25 dates × 6 sites × 2 events = 300 event rows.

| Site | Latitude | Longitude | Local time basis |
|---|---:|---:|---|
| Kuala Lumpur | 3.1410° N | 101.6870° E | UTC+8 |
| Cairo | 30.0440° N | 31.2360° E | UTC+2 |
| Sydney | 33.8688° S | 151.2093° E | UTC+10/+11 (seasonal DST assumption) |
| Tromsø | 69.6492° N | 18.9553° E | UTC+1/+2 (seasonal DST assumption) |
| Maritime NE dateline | 10.0000° N | 179.5000° E | UTC+12 |
| Maritime SE dateline | 25.0000° S | 179.5000° W | UTC−12 |

The two maritime test points deliberately straddle the international date line and use opposite civil offsets. All differences are computed from unrounded event minutes; local display times are rounded to the nearest minute. CSV rows include UTC day shifts to expose date-boundary crossings.

## Reference method and matching assumptions

The independent reference is a separately implemented Meeus solar-coordinate calculation: apparent solar longitude, corrected obliquity, solar declination and equation of time are recomputed at the event time, then sunrise/sunset are solved iteratively for apparent solar-centre altitude −0.833°. This uses the standard combined solar-radius/refraction convention described in NOAA GML sunrise/sunset documentation. It is independent of the app's compact fractional-year Fourier approximation, although both are approximations to solar ephemerides.

Assumptions matched between both calculations:
- Observer elevation: 0 m (sea-level geometric observer); no horizon dip from bridge/deck height.
- Sunrise/sunset threshold: apparent solar-centre altitude −0.833°.
- Same latitude, longitude, local calendar date and fixed civil UTC offset for each sample.
- No weather-specific pressure/temperature refraction correction; standard fixed refraction only.
- No terrain, ship structure, wave horizon, or local obstruction model.

**Reference limitation:** this report does not claim a live USNO API response or a NOAA website calculator export. The independent calculation is documented against NOAA GML's published solar-calculation method notes and Meeus-style equations. NOAA notes its own calculator is theoretically within about one minute for latitudes within ±72°, and less accurate poleward of that. This limitation is material when interpreting the ±1-minute target.

## Results

| Site | Comparable events | >1 min absolute difference | Within ±1 min | Min signed diff | Max signed diff | Both unavailable | Availability disagreement |
|---|---:|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur | 50 | 0 | 100.0% | -0.63 | 0.66 | 0 | 0 |
| Cairo | 50 | 1 | 98.0% | -0.99 | 1.12 | 0 | 0 |
| Sydney | 50 | 4 | 92.0% | -1.13 | 1.20 | 0 | 0 |
| Tromso | 34 | 32 | 5.9% | -6.58 | 5.43 | 14 | 2 |
| Maritime_NE_dateline | 50 | 0 | 100.0% | -0.69 | 0.67 | 0 | 0 |
| Maritime_SE_dateline | 50 | 8 | 84.0% | -1.34 | 2.04 | 0 | 0 |

Signed difference is **app minus independent reference**. Negative means the app event is earlier.

## High-latitude findings

Tromsø produced 34 comparable events. All 34 exceeded ±1 minute; differences ranged from −17.49 to +8.61 minutes. On 15 January 2026 and 15 January 2028, the app reported no event while the independent reference found sunrise and sunset. On 15 June, 15 July and 15 December in both tested years, both calculations reported no sunrise/sunset. These are unavailable-event results, not fabricated times.

The January disagreement is especially important: near the polar-circle seasonal transition, a small solar-declination difference changes whether the −0.833° threshold is crossed. The app's current single-declination-per-day approximation is not robust enough for this latitude.

## Leap-year and UTC-boundary checks

- The app's current implementation uses 366 days for leap years and 365 otherwise.
- 29 February 2028 was explicitly included at all six sites.
- The dateline maritime points were included to test UTC/local-date conversion. UTC day shifts are retained in the CSV; local clock time alone must not be interpreted without its date shift.
- The tested calculation returns minutes relative to the selected local date and the UI clock wraps minutes into 00:00–23:59. A wrapped time can conceal that an event belongs to the adjacent UTC date; the CSV preserves the day shift.

## Acceptance decision

**The ±1-minute target is not met overall.**
- Kuala Lumpur and the NE dateline point met ±1 minute for all 50 comparable events.
- Cairo exceeded ±1 minute in 13/50 events.
- Sydney exceeded ±1 minute in 8/50 events.
- The SE dateline point exceeded ±1 minute in 20/50 events.
- Tromsø failed every comparable event and had two January availability disagreements per year (sunrise and sunset).

These findings are algorithm-to-algorithm comparisons, not a claim about observed sunrise on a moving vessel. The reference assumptions omit actual atmospheric variability and shipboard horizon geometry.

## Recommendation

1. Do not certify the current solar routine against the ±1-minute target.
2. Keep the current code frozen until a separately reviewed replacement is ready.
3. Evaluate a full Meeus implementation or NREL SPA implementation with event-time iteration, explicit polar-condition classification, and date-aware UTC/local-time output.
4. Add observer elevation/horizon-dip as an optional future input only if a shipboard use case and validated model are defined.
5. Keep high-latitude sunrise/sunset unavailable when the apparent-sun threshold is not crossed; never synthesize polar-day/night event times.
6. After any replacement, rerun this same frozen matrix and compare with direct USNO/NOAA service outputs where accessible before release.

## References

- NOAA GML Solar Calculation Details: https://gml.noaa.gov/grad/solcalc/calcdetails.html
- NOAA GML Solar Equations (fractional-year approximation and leap-year denominator): https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF
- USNO Rise/Set/Transit API documentation: https://aa.usno.navy.mil/data/api
- NREL Solar Position Algorithm (SPA) report: https://docs.nlr.gov/docs/fy08osti/34302.pdf

**Conclusion:** current compact algorithm is suitable only as a preliminary low-latitude estimate, not a validated ±1-minute marine sunrise/sunset engine.
