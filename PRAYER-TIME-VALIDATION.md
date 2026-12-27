# Marine Qibla — Prayer-Time Validation Record

**Document status:** Validation plan and known-limitations record. This is not a certificate of religious or governmental approval.

## Current software configuration

- Default calculation convention: Egyptian General Authority of Survey preset (Fajr 19.5°, Isha 17.5°).
- Optional conventions: Muslim World League (18°/17°), Umm al-Qura (18.5° Fajr; 90 minutes after Maghrib), Karachi (18°/18°), and JAKIM Malaysia reference angles (18°/18°).
- Asr: Shafi'i shadow factor (1) only.
- Umm al-Qura Ramadan adjustment: user-selectable +30 minutes to Isha (120 minutes after Maghrib total). The app does not infer the Hijri month automatically.
- Time basis: user-selected vessel UTC offset; GPS/manual coordinates are used as a point location.
- Runtime: calculations are local/offline; no prayer-time API is called.

## Important distinction for JAKIM

The JAKIM option in this app is an **angle-based reference preset**, not a reproduction of the complete official JAKIM timetable system. JAKIM publishes official times by Malaysian zone. Official tables may include zone reference coordinates, calculation conventions, rounding and ihtiyat. Therefore, use e-Solat as the benchmark for Malaysian land zones, but do not claim exact JAKIM certification for arbitrary vessel coordinates or international waters.

## Validation procedure

For every test, record:
- App version/commit, date, latitude, longitude and vessel UTC offset.
- Selected calculation convention and Asr madhhab.
- App outputs for Fajr, sunrise, Dhuhr, Asr, Maghrib/sunset and Isha.
- Reference source, reference location/zone and published values.
- Signed difference in minutes (app minus reference).
- Pass/fail against predeclared tolerances, with reviewer and test date.

### Required test matrix

| Test group | Suggested cases | Primary reference |
|---|---|---|
| Egypt | Cairo and at least one other published city; dates in four seasons | Egyptian General Authority of Survey published timetable |
| Malaysia | Kuala Lumpur (WLY01) and another JAKIM zone; dates in four seasons | JAKIM e-Solat official zone timetable |
| Independent solar events | Same coordinates/dates as above | USNO or NOAA sunrise/sunset calculation |
| Maritime | Open-sea points at low, mid and high latitudes; both sides of UTC date boundary | Independent astronomical calculation; document the chosen convention |
| Ramadan | Umm al-Qura test dates inside and outside Ramadan | Published Umm al-Qura timetable / method specification |

### Suggested engineering acceptance targets (not religious rulings)

- Sunrise and sunset: within 1 minute of a matching independent astronomical calculation when observer elevation/horizon assumptions match.
- Fajr and Isha: within 2 minutes of the same calculation convention and coordinates.
- Dhuhr and Asr: within 2 minutes when the same solar definition, Asr madhhab and rounding convention are used.

Do not compare a ship's point coordinates with a nearby city's zone timetable and treat the difference as a software defect without accounting for the zone reference location and ihtiyat.

## Known limitations — must remain visible to operators

1. The current solar routine is a compact offline approximation. It has not yet been proven to meet the tolerances above.
2. High-latitude cases without a valid solar angle are displayed as N/A. No high-latitude jurisprudential adjustment is currently implemented.
3. The app uses Shafi'i Asr only; Hanafi Asr is not currently selectable.
4. JAKIM option uses 18° Fajr / 18° Isha as a reference convention, not the full official zone algorithm.
5. Egyptian preset values are conventional parameters; local official calendars and scholarly determinations may differ.
6. The Umm al-Qura +30-minute Ramadan Isha adjustment is manual because the app does not yet include an authoritative Hijri calendar determination.
7. Vessel time-zone offset must be entered correctly and updated when the vessel changes time zones.
8. Ship motion, GPS error, atmospheric refraction, observer height, and the visible sea horizon can affect observed sunrise/sunset.

## Primary references

- JAKIM e-Solat portal: https://www.e-solat.gov.my/
- JAKIM FAQ on astronomical calculation inputs: https://www.e-solat.gov.my/index.php?pageId=47&siteId=24
- JAKIM Falak Journal, discussion of Malaysian prayer-time definitions and angles: https://www.islam.gov.my/images/ePenerbitan/jurnal_falak_bil1_2015.pdf
- Adhan JS calculation library and method documentation: https://github.com/batoulapps/adhan-js
- Egyptian method parameter reference (secondary software documentation): https://github.com/batoulapps/adhan-js/blob/develop/METHODS.md

## Approval statement

Until the test matrix is completed and reviewed by a qualified local religious authority and an appropriate astronomical/timekeeping specialist, Marine Qibla must be described as an **informational calculation aid**, not an officially certified prayer-time instrument. Users should verify prayer times against the relevant authority or shipboard religious guidance.
