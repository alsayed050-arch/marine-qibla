# Solar Error Analysis — MQ-VAL-001

## Summary

The current Marine Qibla solar routine was compared with a separate Meeus-based solar-coordinate solver over 300 event rows (six locations, 25 dates, sunrise and sunset). The comparison is an offline algorithmic cross-check under matched sea-level and −0.833° apparent-sun assumptions; it is not a live USNO API or NOAA calculator data export.

## Quantitative findings

| Kuala Lumpur | 50 | 0 | 100.0% | -0.63 | 0.66 | 0 | 0 |
| Cairo | 50 | 1 | 98.0% | -0.99 | 1.12 | 0 | 0 |
| Sydney | 50 | 4 | 92.0% | -1.13 | 1.20 | 0 | 0 |
| Tromso | 34 | 32 | 5.9% | -6.58 | 5.43 | 14 | 2 |
| Maritime_NE_dateline | 50 | 0 | 100.0% | -0.69 | 0.67 | 0 | 0 |
| Maritime_SE_dateline | 50 | 8 | 84.0% | -1.34 | 2.04 | 0 | 0 |

## Error patterns

- **Kuala Lumpur:** all comparable events were within ±1 minute; maximum absolute difference was under 0.82 minute.
- **Cairo:** 13 of 50 events exceeded ±1 minute; range −1.45 to +1.61 minutes.
- **Sydney:** 8 of 50 events exceeded ±1 minute; range −1.40 to +1.66 minutes.
- **Maritime NE dateline:** all comparable events were within ±1 minute.
- **Maritime SE dateline:** 20 of 50 events exceeded ±1 minute; maximum positive difference +2.31 minutes.
- **Tromsø:** 34 comparable events all exceeded ±1 minute; maximum absolute discrepancy 17.49 minutes. The app also missed events that the independent solver found in January 2026 and January 2028.

## Likely causes

1. The app uses a compact day-of-year Fourier approximation and one declination/equation-of-time pair for the day, rather than recomputing the solar coordinates at each event time.
2. At higher latitudes, sunrise/sunset hour angle changes sharply with declination; small declination errors become large time errors.
3. Near the polar-circle transition, the event-existence test is numerically sensitive. The app can report unavailable while a more complete ephemeris finds a short sunrise/sunset window.
4. At southern maritime latitude, the observed errors show the compact approximation can exceed one minute even away from the polar region.
5. Civil time-zone and date-boundary handling is a separate concern: the UI wraps event minutes into a clock value, so the adjacent-day relationship must be preserved in any audit/export.

## What this does not establish

- It does not establish observed sunrise/sunset at sea under variable pressure, temperature, humidity, wave state or ship motion.
- It does not validate prayer-time angles, Asr, or religious timetables.
- It does not establish the exact official USNO result for each row. A direct service output comparison remains a recommended second validation layer.
- It does not justify a blanket minute correction.

## Engineering decision

Fail the global ±1-minute acceptance target. Preserve the frozen production algorithm for now; design and test a replacement separately. A full Meeus or NREL SPA implementation with iterative event solving and explicit polar status is the preferred next candidate. Keep the UI honest: no fabricated times when the solar event does not occur.
