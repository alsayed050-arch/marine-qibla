# MQ-VAL-001 — SunCalc candidate cross-check

**Status:** Offline candidate comparison only; production unchanged.  
**Candidate source:** SunCalc 2.1.x upstream `mourner/suncalc` `index.js`, executed directly from the fetched source in an isolated JavaScript runtime.  
**Matrix:** Same 300 sunrise/sunset rows as the prior SPA comparison: six sites, 25 dates, including leap day 2028.  
**Inputs:** exact per-row latitude, longitude and UTC offset taken from the existing test matrix; elevation 0 m; SunCalc `getTimes(date, lat, lng, 0, utcOffsetMinutes)`. Date input was deliberately constructed at local noon for the requested civil date and then converted to UTC, so the UTC offset does not select an adjacent day.

## Aggregate comparison against frozen app

| Metric | Result |
|---|---:|
| Total event rows | 300 |
| Both app and SunCalc available | 284 |
| Availability disagreements | 4 |
| Unavailable in both | 12 |
| Comparable rows with absolute difference > 1 minute | 76 |
| Maximum absolute difference | 17.52 min |
| Mean absolute difference | 1.20 min |

## By location

| Location | Comparable | >1 min | Max abs diff | Mean abs diff | Availability disagreements |
|---|---:|---:|---:|---:|---:|
| Kuala Lumpur | 50 | 1 | 1.03 min | 0.44 min | 0 |
| Cairo | 50 | 14 | 1.98 min | 0.71 min | 0 |
| Sydney | 50 | 5 | 1.70 min | 0.51 min | 0 |
| Tromso | 34 | 34 | 17.52 min | 5.68 min | 4 |
| Maritime_NE_dateline | 50 | 1 | 1.07 min | 0.39 min | 0 |
| Maritime_SE_dateline | 50 | 21 | 2.42 min | 0.92 min | 0 |

## Key observations

- Kuala Lumpur, Cairo, Sydney and both dateline test points are broadly close to the frozen app. The global one-minute criterion is still not met; small differences over one minute remain, especially Cairo and the south-east dateline cases.
- Tromsø is the critical failure region. SunCalc finds sunrise/sunset on 15 January 2026 and 15 January 2028 while the frozen app reports them unavailable. SunCalc reports genuine polar day on the June/July cases and polar night in December.
- In Tromsø, the frozen app vs SunCalc difference reaches 17.52 minutes in the matrix. The existing simplified app formula is not acceptable for high-latitude sunrise/sunset.
- The four availability disagreements are all Tromsø January cases. Twelve rows are unavailable in both engines (Tromsø June/July/December).
- The matrix is a comparison against the frozen app, not an independent ground-truth test. It does not prove SunCalc is correct merely because it differs from the app.

## Limitations and next gates

1. This run tested only sunrise/sunset. It did not yet validate Fajr, Isha, Dhuhr or Asr.
2. Direct raw USNO API responses were not available in this run. No direct USNO result is claimed.
3. Need reference checks for the four Tromsø availability disagreements and near-grazing dates using USNO/JPL or reproducible authoritative outputs.
4. Need extend SunCalc's custom altitude-event solver to prayer angles and validate Shafi'i Asr independently before integration.
5. Keep the engine local/offline; no CDN/runtime network calls.
6. Do not change `main`, Design D, method presets, or production cache until all acceptance tests pass.

## Reproducibility

The exact source was fetched from `https://raw.githubusercontent.com/mourner/suncalc/master/index.js` and evaluated with only its ES export declarations adapted for the isolated test harness. The app reference rows came from `NREL_SPA_Candidate_Results.csv`. All event results and signed differences are in `SunCalc_Candidate_Results.csv`.

## Initial prayer-angle API smoke test (not validation)

SunCalc's custom altitude events were exercised with the app's existing depression-angle presets on four representative cases. This confirms the API can return custom twilight instants and preserve polar unavailability; it does not establish agreement with the current app or official prayer timetables.

| Location/date | Sunrise | Fajr 19.5° | Fajr 18° | Fajr 18.5° | Sunset | Isha 17.5° | Isha 18° | Isha 19.5° |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur 2026-01-15 UTC+8 | 07:23 | 06:03 | 06:10 | 06:07 | 19:21 | 20:32 | 20:35 | 20:41 |
| Cairo 2026-01-15 UTC+2 | 06:51 | 05:20 | 05:27 | 05:25 | 17:17 | 18:39 | 18:41 | 18:48 |
| Tromsø 2026-01-15 UTC+1 | 11:29 | 05:56 | 06:13 | 06:08 | 12:18 | 17:28 | 17:34 | 17:51 |
| Tromsø 2026-06-15 UTC+2 | N/A | N/A | N/A | N/A | N/A | N/A | N/A | N/A |

The app's existing preset values are being sampled as custom solar-altitude events only. The Umm al-Qura fixed-interval Isha rule, Ramadan manual adjustment, Shafi'i Asr shadow-factor calculation, Dhuhr offset, and next-prayer rollover still require separate implementation and validation. Do not integrate based on this smoke test.

## Initial Shafi'i Asr event smoke test (not validation)

A first candidate implementation of the Shafi'i factor-1 altitude was exercised using SunCalc's custom altitude-event API. The event altitude was derived from the Sun's declination and latitude using:

`h_asr = atan(1 / (1 + tan(|latitude - declination|)))`

The afternoon/descending crossing (`asrSet`) was used, not the morning crossing. This was tested for 2026-01-15 at six representative matrix sites. The comparison below is against the frozen app's simplified equation, not an independent prayer-time authority.

| Location | SunCalc Asr | Frozen app Asr | Approx. signed difference |
|---|---:|---:|---:|
| Kuala Lumpur | 16:46 | 16:46 | +0.77 min |
| Cairo | 14:57 | 14:57 | +1.34 min |
| Sydney | 16:49 | 16:49 | +0.60 min |
| Tromsø | 12:00 | 12:02 | −1.17 min |
| Maritime NE dateline | 15:30 | 15:30 | +0.77 min |
| Maritime SE dateline | 15:32 | 15:31 | +1.26 min |

This confirms the custom-angle API can produce a descending Asr crossing, but does not prove that this approximation matches an authoritative timetable. A complete Asr validation still needs an explicitly defined declination epoch, apparent/geometric altitude convention, and independent reference values. No Asr algorithm has been integrated into the app.
