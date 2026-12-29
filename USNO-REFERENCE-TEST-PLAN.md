# MQ-VAL-001 — Direct USNO reference retrieval

The candidate workflow now executes `tests/usno-reference-matrix.cjs` against all 150 unique date/location rows in `SunCalc_Candidate_Results.csv` (six sites × 25 dates). It calls the official USNO `/api/rstt/oneday` endpoint using each row's exact date, coordinates and east-positive UTC offset, with a low request rate and retries. It preserves each raw `sundata` response in `USNO_Reference_Results.json` and a compact table in `USNO_Reference_Results.csv`, uploaded as the `mq-val-001-usno-reference` Actions artifact.

This retrieval is not yet a pass/fail accuracy comparison. After the artifact is available, parse the raw USNO event values, normalize date-boundary semantics, compare sunrise/sunset and availability separately, and document the provider's minute rounding / horizon conventions. USNO data are rise/set reference events only; they do not independently validate custom Fajr/Isha depression angles or Shafi'i Asr.

Production `main` remains frozen and untouched.