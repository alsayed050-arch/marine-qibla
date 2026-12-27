# Updated preliminary prayer-time validation — Kuala Lumpur and Cairo

**Run date:** 27 December 2026  
**Software:** Marine Qibla current GitHub default-branch build, offline solar routine.  
**Status:** Preliminary screening only; not a certification or approval.

## Important correction to the earlier screening

The earlier report compared the JAKIM table with a 20° Fajr setting. That was not a fair JAKIM comparison. The current JAKIM option in the app is 18° Fajr / 18° Isha. The calculations below were recomputed using that current setting. The earlier 12-minute Fajr discrepancy should therefore not be used as a conclusion about the current JAKIM setting.

## Kuala Lumpur — JAKIM WLY01

- Coordinates used: 3.141° N, 101.687° E (representative WLY01 point).
- Time zone: UTC+8.
- App setting: JAKIM reference angles, 18° / 18°; Shafi'i Asr.
- Official calendar: 2026 Kuala Lumpur & Putrajaya timetable issued by Pejabat Mufti Wilayah Persekutuan; source states Almanak Falak Syarie JAKIM.

### Seasonal spot checks

| Date | Event | App | Official table | App − official |
|---|---|---:|---:|---:|
| 1 Jan 2026 | Fajr | 06:03 | 06:06 | -3 min |
|  | Sunrise | 07:18 | 07:18 | 0 min |
|  | Dhuhr | 13:18 | 13:19 | -1 min |
|  | Asr | 16:40 | 16:42 | -2 min |
|  | Maghrib | 19:14 | 19:17 | -3 min |
|  | Isha | 20:29 | 20:31 | -2 min |
| 1 Jun 2026 | Fajr | 05:47 | 05:49 | -2 min |
|  | Sunrise | 07:02 | 07:02 | 0 min |
|  | Dhuhr | 13:13 | 13:14 | -1 min |
|  | Asr | 16:36 | 16:39 | -3 min |
|  | Maghrib | 19:19 | 19:22 | -3 min |
|  | Isha | 20:34 | 20:37 | -3 min |
| 27 Dec 2026 | Fajr | 06:01 | 06:04 | -3 min |
|  | Sunrise | 07:16 | 07:15 | +1 min |
|  | Dhuhr | 13:16 | 13:17 | -1 min |
|  | Asr | 16:38 | 16:40 | -2 min |
|  | Maghrib | 19:12 | 19:14 | -2 min |
|  | Isha | 20:27 | 20:29 | -2 min |

### Interpretation

- Sunrise agrees within 1 minute in all three spot checks.
- Prayer events are consistently earlier than the official timetable by 1–3 minutes.
- This pattern suggests that the official timetable may apply additional local calculation/rounding or ihtiyat conventions beyond the simple angle-based calculation. It does **not** prove that a fixed +2 or +3 minute correction is universally correct.
- Do not hard-code a blanket correction until the official WLY01 technical parameters and rounding policy are confirmed. The official calendar is the reference for this zone, not a direct template for all ship coordinates.

## Cairo — Egyptian method cross-check

- Coordinates used: 30.044° N, 31.236° E.
- Time zone: UTC+2.
- App setting: Egyptian preset (Fajr 19.5°, Isha 17.5°), Shafi'i Asr.
- Date: 27 Dec 2026.
- Reference: a secondary published timetable identifying the Egyptian General Authority of Survey method. An original authority-issued daily table was not independently retrieved for this check.

| Event | App | Secondary reference | App − reference |
|---|---:|---:|---:|
| Fajr | 05:16 | 05:17 | -1 min |
| Sunrise | 06:49 | 06:49 | 0 min |
| Dhuhr | 11:58 | 11:56 | +2 min |
| Asr | 14:44 | 14:44 | 0 min |
| Maghrib | 17:02 | 17:03 | -1 min |
| Isha | 18:25 | 18:26 | -1 min |

This is a useful preliminary result but cannot substitute for an authority-issued Egyptian calendar and its exact calculation coordinates/rounding policy.

## Current findings

1. The compact solar routine reproduces sunrise well in these low-latitude spot checks.
2. Prayer times show small systematic offsets against the JAKIM annual table (up to 3 minutes in the selected dates).
3. The JAKIM option is now documented as an 18° / 18° reference preset; it is not the complete official JAKIM zone algorithm.
4. The Egyptian preset is close to the secondary Cairo benchmark, but requires an official Egyptian reference before sign-off.
5. These three spot checks are not enough to validate the whole year, high latitudes, or arbitrary vessel positions.

## Required next steps

- Obtain JAKIM's exact WLY01 reference coordinates and official calculation/rounding/ihtiyat specification.
- Obtain an authority-issued Egyptian timetable and its reference coordinates.
- Expand tests to monthly samples and both hemispheres.
- Compare sunrise/sunset against an independent astronomical source with identical observer-height and refraction assumptions.
- Replace the current compact solar approximation with a validated offline algorithm if wider testing shows material drift.
- Keep high-latitude results marked unavailable until a defined and reviewed adjustment method is implemented.

## References

- Official 2026 Kuala Lumpur & Putrajaya prayer timetable, issued by Pejabat Mufti Wilayah Persekutuan; identifies Almanak Falak Syarie JAKIM as its source: https://muftiwp.gov.my/images/falak/takwim/jadual-waktu-solat/KL-dan-Putrajaya/JADUAL_WAKTU_SOLAT_2026_WP_KL_PUTRAJAYA.pdf
- JAKIM e-Solat: https://www.e-solat.gov.my/
- Secondary Cairo daily benchmark (Egyptian General Authority of Survey method): https://www.hijria.com/en/prayertimings/egypt/cairo/
- Calculation-method comparison background: https://fiqhcouncil.org/the-suggested-calculation-method-for-fajr-and-isha/

**Approval statement:** Marine Qibla remains an informational calculation aid. It is not certified by JAKIM, the Egyptian Survey Authority, or a maritime authority.
