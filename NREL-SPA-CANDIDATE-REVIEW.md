# MQ-VAL-001 — NREL SPA Candidate Review

**Branch:** `mq-val-001-nrel-spa-candidate`  
**Base / frozen production commit:** `f53edd29d2a709c78abf4082c7267e7d4c2abc3e`  
**Production solar algorithm:** unchanged. This document evaluates a candidate only.

## Candidate identified

The `acamarata/nrel-spa` project provides a zero-dependency JavaScript implementation of the NREL Solar Position Algorithm. Its README states that its output is validated against the original NREL C reference implementation. The package metadata identifies the wrapper as MIT licensed; its LICENSE also reproduces separate NREL/Alliance source terms for the core port. Those notices must be retained if any of that source is redistributed.

Candidate references:
- Project: https://github.com/acamarata/nrel-spa
- Package metadata: https://raw.githubusercontent.com/acamarata/nrel-spa/main/package.json
- Core source: https://raw.githubusercontent.com/acamarata/nrel-spa/main/lib/spa.js
- License and third-party notice: https://raw.githubusercontent.com/acamarata/nrel-spa/main/LICENSE
- NREL SPA report: https://docs.nlr.gov/docs/fy08osti/34302.pdf
- NREL SPA implementation page: https://midcdmz.nlr.gov/spa/

## Important integration checks

1. **Browser/offline compatibility:** the current package entrypoint uses Node/CommonJS loading internally. Do not assume that the npm entrypoint can be copied directly into the browser. A browser bundle or a carefully reviewed standalone build is required.
2. **Licensing:** retain the package MIT notice and the separate NREL source terms verbatim if the corresponding implementation is bundled. Confirm source provenance and redistribution terms before release.
3. **Polar handling:** the package documents no-rise/no-set values as NaN. The app must display unavailable sunrise/sunset and must never wrap a sentinel into a plausible clock time.
4. **Calendar-day semantics:** use an explicit YYYY-MM-DD calendar date for rise/set. Do not construct a local Date whose UTC date can shift on devices in other time zones.
5. **Time zone:** keep the vessel's explicitly selected UTC offset east-positive. Do not silently infer a vessel's civil zone from longitude.
6. **Observer assumptions:** set and document elevation, pressure, temperature, and atmospheric refraction. A fixed standard atmosphere does not model actual sea conditions.
7. **App integration:** retain current prayer presets and Design D. The solar engine replacement must not alter the Egyptian/JAKIM angle definitions, Asr school, or unrelated UI.

## Validation gates before production replacement

- Run the frozen MQ-VAL-001 date/location matrix using the candidate.
- Compare representative events against direct USNO API outputs (or a reproducible NOAA calculator export) with matching date, coordinates, timezone, observer elevation and refraction assumptions.
- Include both hemispheres, leap day 2028, both sides of the International Date Line, and Tromsø seasonal transition dates.
- Confirm event existence classification separately from event-time error.
- Compare results to the NREL C reference test vectors and record source/library version and checksum.
- Run browser tests in offline mode and on Android/iOS target browsers.
- Do not merge to the production branch until all gates pass and the report includes exact raw reference responses.

## Current decision

**Candidate executed as an independent cross-check against the existing 300-row matrix; not integrated into the app.** The candidate results are recorded in `NREL_SPA_Candidate_Results.csv` and `NREL_SPA_Candidate_Report.md`. This is not a direct USNO API or live NREL calculator export. The global ±1-minute criterion fails, driven mainly by Tromsø high-latitude differences and some event-availability disagreements.

The production branch remains unchanged.


## Follow-up code diagnosis

An isolated execution of the candidate branch's modified `solarData()` on Tromsø 15 January 2026 shows that the current simplified solar routine itself returns `riseH = null` (sunrise and sunset unavailable) while Fajr and other prayer angles can remain finite. NREL SPA returns sunrise and sunset. Thus the high-latitude sunrise/sunset disagreement is in the horizon-crossing calculation, not solely caused by the all-or-nothing guard. The guard is still a separate defect because it hides otherwise valid event values whenever any one angle is unavailable.

## Follow-up: reference access and redistribution review (2026-12-29)

### Official USNO reference access

The USNO API documentation confirms the `rstt/oneday` endpoint accepts a calendar date, decimal latitude/longitude (north/east positive), and an east-positive UTC offset. It returns rise, set and transit data and explicitly reports continuous-above/continuous-below-horizon conditions. The API supports years 1700–2100.

A direct request for the Tromsø reference case (2026-01-15, 69.6492 N, 18.9553 E, UTC+1) was attempted through the available research interface but the API URL was inaccessible there. Therefore no raw USNO response has been obtained and no USNO comparison is claimed. This remains an open validation gate.

### SPA package source and licensing

The candidate package metadata identifies version 2.2.0. Its package license is MIT for the wrapper/build tooling, but its own LICENSE contains a separate NREL/Alliance third-party notice for the core `lib/spa.js` port. Any redistribution of the core must retain the complete applicable notice; do not treat the package's top-level MIT label as the sole license for the SPA core. NREL's official SPA page also requires developers to reference the algorithm and make its notice accessible to end users.

The package README documents two important integration rules:
- For rise/set, pass an explicit `YYYY-MM-DD` calendar-date string; a local JavaScript `Date` can silently resolve to the previous UTC date on devices in some time zones.
- Genuine polar day/night produces unavailable rise/set values (`NaN` in the package API); callers must preserve that state and never wrap a sentinel into a clock time.

### Current decision

No production integration is authorized by this review. Before an SPA-backed offline candidate is built, preserve the full license notice and verify exact event-time semantics against the original NREL reference vectors. The direct USNO raw-response gate is still open. Keep the candidate isolated from `main`.

## Alternative engine review: SunCalc 2.1.x (2026-12-29)

The official NREL SPA distribution page states that the supplied SPA software is for internal, noncommercial purposes only and shall not be redistributed; it also requires an application to reference the algorithm and make the notice accessible to end users. This is a material release constraint for a publicly hosted PWA. Do not bundle the official NREL C distribution or assume the third-party JavaScript port's MIT wrapper license resolves the separate core terms. Obtain written licensing clarification before any NREL-core redistribution.

A more suitable open-source candidate for an offline public PWA is **SunCalc 2.1.x**:
- Repository: https://github.com/mourner/suncalc
- Current package metadata inspected: 2.1.4, dependency-free JavaScript.
- License inspected: BSD 2-Clause; source and binary redistribution permitted subject to retaining the copyright, conditions and disclaimer.
- The current README describes a Meeus-based precision-focused rewrite, validation against JPL Horizons and USNO, and typical sunrise/sunset timing errors around 15 seconds against whole-minute references.
- Its `getTimes(date, lat, lng, height, utcOffset)` API accepts an explicit UTC offset in minutes and returns `null` when an event does not occur on that civil day.
- Its day-selection documentation specifically addresses dates above 60° latitude where two events can occur near opposite civil-day boundaries, and anchors selection to the solar day containing local noon.
- It is suitable for a local/offline build; do not load it from a CDN at runtime.

These are upstream project claims and API/documentation findings, not yet independent validation of this app's required locations or prayer-time outputs. No SunCalc code has been integrated or run against the MQ-VAL-001 matrix in this commit.

### Revised next experiment

1. Create a separate SunCalc-based candidate implementation on this branch only.
2. Compare its sunrise/sunset outputs against the existing SPA candidate CSV and, when accessible, direct USNO raw responses; retain exact date/offset/day-boundary semantics.
3. Test Tromsø dates near seasonal transition and polar regimes, including cases with two crossings around civil-day boundaries.
4. Extend comparison to custom Fajr/Isha depression angles and Shafi'i Asr using the SunCalc solar position/event solver; do not silently change the existing prayer method presets.
5. Keep production `main` frozen until the complete matrix, reference evidence, and offline browser tests pass.

No production code or production branch was changed by this alternative-engine review.

## SunCalc candidate execution results (2026-12-29)

SunCalc source was executed offline in an isolated JavaScript runtime against the full existing 300-row sunrise/sunset matrix. Per-row UTC offsets were taken from the matrix (including DST offsets for Sydney and Tromsø). The input instant was set to local noon on the requested date, converted to UTC, before calling `getTimes(..., utcOffsetMinutes)`; this avoids accidentally selecting the adjacent civil date.

Aggregate: 284 comparable rows; 4 availability disagreements; 12 unavailable in both; 76 comparable rows differ from the frozen app by more than one minute; maximum absolute difference 17.52 min; mean absolute difference 1.20 min.

Tromsø remains the critical region: four January availability disagreements (SunCalc finds sunrise/sunset, frozen app does not), and a maximum comparable difference of 17.52 minutes. Twelve Tromsø rows are unavailable in both engines in June/July/December. This is a candidate-vs-app comparison only, not independent truth validation.

Detailed artifacts:
- `SunCalc_Candidate_Results.csv` — all 300 rows with per-row offset, event availability and signed difference.
- `SunCalc_Candidate_Report.md` — aggregate and per-location analysis.

No production code was changed. Prayer-time event validation remains outstanding.

## Reference-source follow-up and Asr smoke test (2026-12-29)

The USNO documentation has been rechecked. It specifies the `/api/rstt/oneday` endpoint, east-positive time zones, decimal-degree coordinates, and explicit notes for continuous-above/below-horizon states. The separate USNO rise/set documentation explains that output is rounded to the nearest minute because local atmospheric conditions limit practical precision; it specifically warns that high-latitude rise/set can vary by several minutes. These details reinforce that sub-minute differences should not be overinterpreted and that Tromsø needs targeted reference checks.

A direct live JSON request to the USNO endpoint remains inaccessible through the available research interface in this session. Therefore the SunCalc candidate has not been independently cross-validated against a raw USNO response for the Tromsø January cases. Do not label the current comparison as a USNO validation.

A Shafi'i factor-1 Asr smoke test was also run for six sites on 2026-01-15. SunCalc's descending custom-altitude crossing produced times within about 0.6–1.34 minutes of the frozen app's approximate formula. This is only an API/implementation smoke test, not an authoritative validation, and no code was integrated.

Latest artifact: `SunCalc_Candidate_Report.md`. Production `main/index.html` remains unchanged (blob SHA 73fa31083e9a3188a07d7fec72736cd5734115e7).


## Full prayer-event matrix follow-up (2026-12-29)

A full candidate-to-app comparison was added in `Prayer_Event_Candidate_Report.md` and `Prayer_Event_Candidate_Results.csv`.

- 150 unique location/date/UTC-offset cases × 5 existing presets × 6 events = 4,500 event rows.
- Events: Fajr, sunrise, Dhuhr, Asr, Maghrib, Isha.
- Dhuhr: all 150 cases per preset were within 1 minute of SunCalc transit +2 min; maximum absolute difference 0.95 min and mean 0.314 min.
- Fajr: mean absolute difference 0.62–0.63 min; maximum 4.92–5.38 min; 21 comparable cases per preset exceeded 1 minute.
- Asr: mean absolute difference 1.804 min; maximum 26.51 min; 60 comparable cases per preset exceeded 1 minute. The two availability disagreements were near high-latitude edge cases.
- Sunrise/Maghrib: mean absolute differences 0.879/1.44 min; maximum 7.00/17.51 min, with two availability disagreements in each.
- Isha angle presets: mean absolute difference 1.06–1.66 min depending on preset; the fixed Umm al-Qura interval naturally tracks the sunset difference.

This is still a comparison of two implementations, not an independent truth test. SunCalc documents that its custom time API uses the ascending crossing for the morning name and descending crossing for the evening name, and that its returned times are absolute instants; the test used the explicit east-positive UTC offset and local-noon date selection. Its high-latitude documentation also warns that duplicate crossings can occur near opposite civil-day boundaries and that null/alwaysUp/alwaysDown must be preserved. See the upstream documentation: https://github.com/mourner/suncalc/blob/master/README.md.

**Release decision unchanged:** the ±1-minute criterion is not established, and no source code was integrated. Direct raw USNO reference responses and browser/offline validation remain open gates.


## Asr discrepancy diagnosis (2026-12-29)

Added `Asr_Discrepancy_Diagnosis.md`. The largest Asr mismatches are Tromsø: about 26.5 min on 2026-01-15 and 13.8 min on 2026-02-15. The candidate harness uses the same Shafi'i factor-1 target-altitude formula on both sides and the descending SunCalc crossing. A targeted declination comparison shows the frozen app's low-order day-of-year approximation differs from SunCalc's Meeus-based declination by −11.79 arcmin at Tromsø on 15 Jan, −21.75 arcmin on 15 Feb, and +24.78 arcmin on 15 Sep 2026. The angular error is amplified in the Asr hour-angle solution at high latitude. This is a likely cause, not proof of the correct prayer time: SunCalc is still only a candidate and Asr requires a separately defined authoritative convention. No production patch is justified until independent solar-position and Asr references are obtained.


## Offline SunCalc integration candidate (2026-12-29)

A pinned **SunCalc 2.1.4 solar-only browser build** has now been added to this candidate branch:

- `vendor/suncalc-solar.js` — solar-position and solar-event portion extracted from the exact upstream v2.1.4 source; Moon calculations omitted to reduce payload.
- `vendor/SUNCALC-LICENSE.txt` — complete upstream BSD 2-Clause notice.
- `index.html` — candidate-only prayer calculation now calls the local engine for sunrise, sunset, solar transit, custom Fajr/Isha depression angles, and the descending Shafi'i factor-1 Asr crossing.
- `sw.js` — caches the local engine for offline use and uses a candidate-specific cache name.

Implementation details:
- The date passed to SunCalc is anchored to local civil noon, with the vessel's explicit east-positive UTC offset passed in minutes.
- Event times are converted back to the vessel's civil-day minute count without relying on the device's local timezone.
- Asr target altitude is recalculated from SunCalc's solar declination at the computed solar transit; the afternoon/descending crossing is used.
- Umm al-Qura Isha remains the existing sunset +90 minutes rule, with the existing manual Ramadan +30 minute adjustment.
- Missing crossings remain `null`; no polar event is converted into a fabricated clock time.
- No external runtime network requests were added. The library is a local asset and is listed in the service-worker precache.

**Validation status:** source and licence have been committed to the candidate branch, and the candidate page/service-worker references have been updated. This is an implementation step, not a passed test. The candidate has not yet completed browser execution, offline-install verification, the full 4,500-row event matrix using the integrated browser code, or raw USNO/JPL reference comparison. Do not merge or deploy to `main`.

### Next test sequence
1. Static syntax and missing-asset checks on the candidate branch.
2. Run browser calculations for all 150 date/location/offset cases and five presets; compare integrated output with the standalone SunCalc harness.
3. Explicitly test vessel offsets that cross UTC date boundaries, both dateline points, leap day, and Tromsø near polar transitions.
4. Verify that the service worker installs and serves the engine offline after a clean cache.
5. Compare sunrise/sunset/transit against exact USNO one-day responses where available; USNO's documented endpoint returns rise, set and transit, with continuous-above/below notes. Its rise/set reference is rounded to the nearest minute and high-latitude times can vary by several minutes, so use matched assumptions and do not interpret sub-minute differences as meaningful.
6. Validate Asr separately against an explicitly specified independent factor-1 implementation. USNO rise/set data alone cannot validate Asr.


## Candidate CI smoke-test correction and result (2026-12-29)

The first passing CI run was not a meaningful event-calculation test: the test harness used `instanceof Date` across a Node VM boundary, so valid Date objects created inside the isolated engine were misclassified as unavailable. The run reported 0 event values and 4,500 nulls. This was identified by inspecting the raw Actions log, not accepted as a valid pass.

The harness was corrected to recognize finite date-like values by their `getTime()` method. A second issue was then exposed correctly: Umm al-Qura Isha can occur after midnight at high latitudes. The smoke test now permits a next-civil-day Isha (and counts it explicitly) while requiring the other events to remain within the requested civil day. The CI workflow also now checks `sw.js` syntax.

Corrected run: [GitHub Actions run 52488121038](https://github.com/alsayed050-arch/marine-qibla/actions/runs/52488121038), commit `d485125afeff33d684d8c05425a53b14b3e66ef8` — **success**.

- 150 unique date/location/offset cases.
- 750 method runs (five presets per case).
- 4,328 finite event values.
- 172 unavailable events preserved as null.
- 2 valid next-day Isha values (Tromsø, May 2026 and May 2028).
- 0 out-of-range or non-finite event failures.
- Application inline JS, bundled solar engine, and service worker syntax checks all passed.

**Scope limitation:** this is still a Node smoke test of the standalone SunCalc engine and a mirrored event-conversion calculation. It does not execute the browser page's actual `solarData()` function, DOM rendering, service-worker installation, or offline behavior. It is not a ground-truth astronomical validation and does not establish the ±1-minute acceptance criterion. Direct USNO raw responses and real browser/offline tests remain open gates. Keep the production branch unchanged.


## Actual app solarData matrix execution (2026-12-29)

The smoke test was strengthened again to extract and execute the actual `solarData()` function from the candidate `index.html`, rather than only mirroring its calculations. The SunCalc engine and extracted function are now evaluated in the same JavaScript realm, matching the browser's Date identity semantics. The harness executes all 150 date/location/offset cases across all five presets.

Verified run: [GitHub Actions run 52488449173](https://github.com/alsayed050-arch/marine-qibla/actions/runs/52488449173), commit `892da58de09b35b6180aaf9a22e0ce3237d96a02` — **success**.

- 150 cases; 750 actual `solarData()` invocations.
- 4,328 finite event values; 172 null/unavailable events.
- 2 next-day Isha values preserved (Tromsø May 2026 and May 2028).
- 0 non-finite or out-of-range event failures.
- Inline app JS, vendor engine JS and service-worker JS syntax checks passed.

This improves confidence in the app's solar calculation function across the matrix, but it remains a Node VM execution with a minimal selector stub. It does not exercise browser DOM rendering, geolocation, real service-worker installation/cache behavior, or a device's offline launch. Nor is it an independent astronomical truth test: the ±1-minute criterion and raw USNO reference comparison remain unproven. Do not deploy or merge to production.


## Chromium browser and offline PWA smoke test (2026-12-29)

Added a Playwright Chromium CI test that serves the candidate locally over HTTP and exercises the actual page at a 412×915 mobile viewport. The test enters Kuala Lumpur coordinates, calculates Qibla, changes gyro heading, selects JAKIM and confirms a Dhuhr time is rendered, waits for Service Worker installation, checks the candidate cache and all precached shell assets, then disables network and reloads the page.

Verified run: [GitHub Actions run 52495017300](https://github.com/alsayed050-arch/marine-qibla/actions/runs/52495017300), workflow commit `624f846f40811658cb6a7eaf6a0b087ede64c5ef` — **success**.

Observed browser output:
- Manual Qibla calculation: PASS.
- JAKIM prayer method: PASS; Dhuhr rendered as `13:17` in the CI runner's test clock context.
- Service Worker cache `marine-qibla-mqval001-suncalc-candidate-v1`: created.
- Precache verified: app root, index, solar engine, manifest, three app icons and five font files.
- Offline reload: PASS; page title and local solar engine remained available.
- Browser page errors: 0; failed requests: 0.

**Scope:** Chromium headless CI on a 412×915 viewport, not a physical Galaxy/Samsung browser test or iOS Safari/WebKit test. It verifies offline shell reload and engine availability, not every interactive feature while offline. Prayer-time astronomy is still not independently validated against raw USNO observations, and the ±1-minute acceptance target remains open. No production merge/deployment was made.


## WebKit mobile viewport smoke test (2026-12-29)

The first WebKit workflow attempt failed before launching the browser because the newly added test file contained over-escaped regular-expression literals. The failure was isolated to test-harness syntax; the application checks and Chromium test had already passed. The harness was corrected and rerun.

Verified run: [GitHub Actions run 52531442127](https://github.com/alsayed050-arch/marine-qibla/actions/runs/52531442127), commit `1cd4ca8d66d19ddfea06b558f21c18089a835390` — **success**.

WebKit output:
- WebKit 27.2, Linux CI, mobile emulation at 390×844.
- Manual Kuala Lumpur coordinates and Qibla calculation: PASS.
- JAKIM preset selected; Dhuhr rendered as `13:17` in the CI runner's test clock context.
- Horizontal overflow: NONE; document and body widths both 390 px.
- Browser page errors: 0; failed requests: 0.

The same workflow also reran and passed the Chromium 412×915 test, including Service Worker cache creation, precache verification, offline reload, and local solar engine availability.

**Scope limitation:** Playwright's WebKit build is not branded Apple Safari and the Linux CI run is not a physical iPhone/iPad test. The mobile dimensions/touch configuration are emulated. This provides a useful cross-engine layout/calculation smoke test, not certification of Safari behavior or real-device performance. Playwright documents that its WebKit is built from upstream WebKit and can differ from Safari; closest Safari coverage requires macOS. See https://playwright.dev/docs/browsers and https://playwright.dev/docs/emulation.

No production merge or deployment was made. The astronomical ±1-minute acceptance gate and independent raw USNO reference comparison remain open.


## Direct USNO reference matrix and integrated-app comparison (2026-12-29)

The candidate workflow now retrieves the official USNO `/api/rstt/oneday` response for all 150 unique date/location/offset cases in the frozen matrix. Retrieval completed with **150/150 successful responses**, zero request failures, and six Tromsø cases with no rise/set because USNO explicitly reported the Sun continuously above or below the horizon. The raw JSON and normalized CSV are preserved in the Actions artifact `mq-val-001-usno-reference`.

The comparison was then strengthened to execute the actual candidate `solarData()` function, export its returned event values for every matrix case and all five prayer presets, and compare the integrated app's sunrise and Maghrib values against the corresponding raw USNO rise/set times. This is not merely the earlier isolated SunCalc API comparison.

Verified run: https://github.com/alsayed050-arch/marine-qibla/actions/runs/52533550284 — **success**.

| Site | Event | Cases | Available / comparable | Availability mismatches | >1 min | Max absolute difference | Mean absolute difference |
|---|---|---:|---:|---:|---:|---:|---:|
| Kuala Lumpur | Sunrise | 25 | 25 | 0 | 0 | 0.507 min | 0.281 min |
| Kuala Lumpur | Sunset | 25 | 25 | 0 | 0 | 0.525 min | 0.239 min |
| Cairo | Sunrise | 25 | 25 | 0 | 0 | 0.504 min | 0.290 min |
| Cairo | Sunset | 25 | 25 | 0 | 0 | 0.505 min | 0.243 min |
| Sydney | Sunrise | 25 | 25 | 0 | 0 | 0.519 min | 0.272 min |
| Sydney | Sunset | 25 | 25 | 0 | 0 | 0.487 min | 0.234 min |
| Tromsø | Sunrise | 25 | 19 | 0 | 0 | 0.524 min | 0.252 min |
| Tromsø | Sunset | 25 | 19 | 0 | 0 | 0.610 min | 0.279 min |
| Maritime NE dateline | Sunrise | 25 | 25 | 0 | 0 | 0.491 min | 0.234 min |
| Maritime NE dateline | Sunset | 25 | 25 | 0 | 0 | 0.534 min | 0.300 min |
| Maritime SE dateline | Sunrise | 25 | 25 | 0 | 0 | 0.454 min | 0.244 min |
| Maritime SE dateline | Sunset | 25 | 25 | 0 | 0 | 0.485 min | 0.224 min |

**Result:** the integrated candidate app has zero availability mismatches against USNO and no sunrise/sunset difference greater than one minute in this 150-case matrix. All six unavailable Tromsø date cases are preserved as unavailable in both USNO and the app; they are not converted to fabricated clock times. The largest observed difference is 0.610 minute (36.6 seconds).

USNO's one-day service provides rise, set, transit and civil twilight, and reports continuous-above/below-horizon conditions; it does not provide Fajr, Isha or Asr prayer times. USNO also cautions that high-latitude rise/set results are sensitive to refraction, observer height and horizon conditions. Therefore this result closes the direct-reference gate for the candidate's **sunrise/sunset implementation only**, under the tested sea-level/standard reference assumptions. It does not close the prayer-angle or Asr gate.

The candidate CI also reran successfully: actual solarData matrix (150 cases × 5 presets), Chromium PWA/offline test, WebKit mobile smoke test, syntax checks, and USNO retrieval/comparison.

### Remaining validation gates

1. Independently validate Fajr/Isha depression-angle events. The USNO one-day API only exposes civil twilight, not arbitrary −17°, −18°, −18.5° or −19.5° crossings. Do not infer those prayer events from sunrise/sunset alone.
2. Independently validate Shafi'i factor-1 Asr using a documented solar-altitude/declination reference. USNO's celestial-navigation API may provide the needed Sun altitude and declination at specified UT1 instants; its response schema is being probed before building a reproducible Asr comparison.
3. Complete a physical Android/Samsung test and a real Apple Safari/iOS test. CI WebKit is not branded Safari and is not a physical device.
4. Keep the candidate branch isolated. No production merge or deployment until the remaining gates are met and reviewed.

Production `main` was rechecked at `2f2ed9adf73d9caeb732e1f120412a005b55c263` and remains unchanged.
