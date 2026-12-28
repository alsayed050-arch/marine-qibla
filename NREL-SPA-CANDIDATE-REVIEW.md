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
