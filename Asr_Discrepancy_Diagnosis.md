# MQ-VAL-001 — Asr discrepancy diagnosis

**Scope:** diagnostic follow-up to `Prayer_Event_Candidate_Results.csv`. Candidate-only; no production code changed.

## Finding

The largest Asr differences are concentrated at Tromsø (69.6492° N). On 2026-01-15, the frozen app reports about 12:02 while SunCalc's descending factor-1 Asr crossing is about 12:29 (26.5 minutes later). On 2026-02-15 the difference is about 13.8 minutes. The same result repeats across all five prayer presets because Asr does not depend on the selected Fajr/Isha method.

The test harness calculates the Shafi'i factor-1 target altitude using the same formula on both sides: h_asr = atan(1 / (1 + tan(abs(latitude - solar_declination)))). It then compares the app's hour-angle approximation with SunCalc's descending solar-altitude crossing. Thus the discrepancy is not caused by using the wrong morning/evening event name in this run.

## Solar declination cross-check

I compared the app's existing low-order day-of-year declination approximation with SunCalc's Meeus-based declination at solar transit. These are not independent truth measurements, but they isolate a likely source of the Asr divergence.

| Location/date | App declination | SunCalc declination | Difference |
|---|---:|---:|---:|
| Tromsø 2026-01-15 | −21.27271° | −21.07619° | −11.79 arcmin |
| Tromsø 2026-02-15 | −12.95234° | −12.58982° | −21.75 arcmin |
| Tromsø 2026-06-15 | +23.28593° | +23.31829° | −1.94 arcmin |
| Tromsø 2026-09-15 | +3.34303° | +2.92999° | +24.78 arcmin |
| Tromsø 2026-12-15 | −23.21942° | −23.27644° | +3.42 arcmin |
| Cairo 2026-01-15 | −21.27271° | −21.08252° | −11.41 arcmin |
| Kuala Lumpur 2026-01-15 | −21.27271° | −21.11866° | −9.24 arcmin |

The app approximation's declination error is magnified in the Asr hour-angle solution at high latitude, where the Sun's path intersects the relevant altitude at a shallow geometry. This is consistent with the observed concentration of large errors at Tromsø. It is a strong diagnostic explanation, not proof of the absolute correct prayer time.

## Limits

- It explains why Asr has a much larger candidate difference at high latitude than Dhuhr.
- It does not prove SunCalc is the correct production engine; both must still be compared with authoritative reference values and a documented Asr convention.
- It does not justify patching only the declination equation in production: Fajr, Isha, sunrise, sunset, and Dhuhr all depend on solar position/time and need a unified, validated engine.
- No special high-latitude prayer-time fallback has been selected. Do not fabricate Asr when a crossing does not occur.

## Next validation work

1. Obtain raw USNO daily solar-event responses for the same date/location/offset rows; USNO provides sunrise, sunset, transit and continuous-above/below notes, but not Asr prayer times.
2. Independently validate solar position/transit against USNO or JPL references.
3. Validate Asr separately against a clearly specified Shafi'i factor-1 implementation, with explicit apparent/geometric altitude and declination epoch conventions.
4. Extend dates around seasonal transitions and polar regimes at Tromsø, and add UTC/date-line boundary cases.
5. Keep candidate and production branches separate until every acceptance gate passes.

## References

- SunCalc v2 README and API: https://github.com/mourner/suncalc/blob/master/README.md
- USNO API parameters and one-day Sun/Moon service: https://aa.usno.navy.mil/data/api
- USNO rise/set definitions and high-latitude accuracy caveat: https://aa.usno.navy.mil/faq/RST_defs
