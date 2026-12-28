# Solar Error Analysis — MQ-VAL-001

## Summary

The current Marine Qibla solar routine was compared with a separate Meeus-based solar-coordinate solver over 300 event rows (six locations, 25 dates, sunrise and sunset). This is an offline algorithmic cross-check under matched sea-level and −0.833° apparent-sun assumptions, not a live USNO API or NOAA website export.

## Quantitative findings

| Kuala Lumpur | 50 | 0 | 100.0% | -0.81 | 0.66 | 0 | 0 |
| Cairo | 50 | 13 | 74.0% | -1.45 | 1.61 | 0 | 0 |
| Sydney | 50 | 8 | 84.0% | -1.40 | 1.66 | 0 | 0 |
| Tromso | 34 | 34 | 0.0% | -17.49 | 8.61 | 12 | 4 |
| Maritime_NE_dateline | 50 | 0 | 100.0% | -0.81 | 0.63 | 0 | 0 |
| Maritime_SE_dateline | 50 | 20 | 60.0% | -1.46 | 2.31 | 0 | 0 |

## Interpretation

- **Kuala Lumpur and Maritime NE dateline:** all comparable events met ±1 minute in this sample.
- **Cairo, Sydney and Maritime SE dateline:** some events exceeded ±1 minute; consult row-level CSV for signed differences.
- **Tromsø:** large errors and availability disagreements occurred near the polar seasonal threshold. Both solvers correctly return unavailable for the sampled polar-day/night dates when no apparent sunrise/sunset occurs.

## Likely causes

1. The app uses one equation-of-time and declination pair for the date rather than recomputing solar coordinates at each event time.
2. Near high latitudes, the sunrise/sunset hour angle is highly sensitive to declination.
3. Near the polar threshold, event-existence classification is numerically sensitive.
4. Civil-time wrapping is separate from astronomical calculation; event day shifts must be retained in exports and display logic.

## Limitations

- No observed shipboard horizon or weather-specific refraction was modelled.
- No prayer-angle or religious timetable validation was performed.
- Direct USNO/NOAA service output for every row was not obtained; the reference is a separately implemented Meeus calculation documented against NOAA conventions.
- No blanket minute correction is justified.

## Engineering decision

Fail the global ±1-minute acceptance target. Preserve the frozen production algorithm for now; evaluate a full Meeus or NREL SPA implementation with iterative event solving, explicit polar status and date-aware output in a separate branch. Do not fabricate events when the Sun does not cross the apparent horizon.
