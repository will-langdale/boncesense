# Tilt research toolkit

Start with [findings](findings.md) and the [game defaults](../../src/tilt-defaults.ts).
Run from the repository root with Bun. The scripts use Bun and the game's
TypeScript detector directly, with no additional packages.

```sh
bun research/tilt/scripts/analyse.ts
```

This reads only the four CSVs. It reports peak magnitudes, sample variances,
linearly interpolated percentiles, replay counts and a sweep of angle crossings.
Variance uses n − 1 and squared units. Statistics pool movements, so a player
who repeats more often contributes more. Compare by participant before
generalising. Check the signed CSV values when investigating posture.

## Add a recording

1. Keep schema 1 calibration JSON outside the repo or in the ignored
   `research/tilt/raw/` directory. Never commit exports or participant identities.
2. Check [sessions](data/sessions.csv). Reuse the participant code for the same
   person and give each recording a new session code across the whole dataset.
   Import each recording once. Duplicate session codes are rejected, but a
   renamed recording with a fresh code cannot be detected.
3. Run the tests to check the method's settings, then import one file at a time.
   For example, for a new participant and the next available session:

```sh
bun test
bun research/tilt/scripts/extract.ts P002 S005 /path/to/boncesense-calibration-export.json
bun research/tilt/scripts/analyse.ts
git diff -- research/tilt/data
```

4. Check sample gaps, prompt transitions, mismatches and incidental movements.
   Review replay counts against the export while it is still available. Update
   findings.md with the new cohort, uncertainty and any recommendation changes.
   Keep only derived CSVs in version control. Remove temporary local copies
   when finished. The scripts never delete input files.
5. Version changes to segmentation, labels, detector logic or replay settings.
   Preserve the old method for comparison or separate the cohorts. The analyser
   rejects mixed method versions. The CSVs cannot regenerate raw traces.

## Method 1

- **[Sessions](data/sessions.csv)** record participant, session, method, screen
  rotation, effective rate, worst delivery gap and continuous replay totals.
  No wall-clock time, filenames, user agents or sensor streams are retained.
  Only finite orientation samples in delivery order are used. Tilt is
  asin(cos(beta) × cos(gamma)) in degrees. Velocity is the signed change over
  the preceding 100 ms divided by 0.1 s, interpolating the older angle.
  The first 100 ms use zero. Sparse delivery can distort speed and dwell.
- **[Exercises](data/exercises.csv)** cover every prompt from start inclusive
  to end exclusive. They include duration, sample count, signed angle range,
  median, sample standard deviation and signed velocity extremes. The full
  prompt includes transitions, even where a previous gesture continues.
- **[Observations](data/observations.csv)** identify peaks by session and
  observation number. A local maximum of absolute tilt must reach 20° and
  drop at least 15° on both sides before a higher peak or the trace edge.
  Prominence is the smaller drop. The peak's sign gives the action. Matching
  prompts are consistent. A disagreement in the first second is a boundary
  case. Later disagreements are incidental on no-answer prompts and mismatches
  otherwise. Substantial candidates have prominence ≥25° and exclude incidental
  peaks. Review boundary and mismatch cases separately. These labels infer
  movement, not intent.
- Rise starts at the last outward entry into ≥20° before the peak. Peak speed
  is the largest outward velocity from there through the peak. Rest is the
  median of up to 30 preceding readings since the previous peak. Return is
  the signed angle closest to vertical before the next peak or trace end.
  Neither is guaranteed to be a settled posture. Next peak spacing includes
  incidental peaks. Recovery measures time from a default trigger until first
  reaching ±20° after the peak, excluding subsequent dwell.
- **[Crossings](data/crossings.csv)** link to each observation at 5° intervals
  starting at 10°. Times are relative to the peak. Outward is the last entry
  into the band at or beyond that magnitude, inward the first return to or
  below it. Outward speed is positive in the gesture direction. Empty cells
  indicate unavailable measurements. Crossings estimate threshold coverage.
  They cannot replay repeated crossings, continuous dwell or arbitrary filters.
- The extractor replays [TiltGesture](../../src/tilt.ts) from a fresh state
  once per recording for the original angle-only defaults and once for the previous ±22° trigger
  and ±15° neutral band. It matches a same-direction event in the 500 ms up
  to each peak. Delay is default minus legacy trigger time for shared hits.
  Matching is per peak, so closely spaced peaks can share a hit. Session totals
  count actual events independently. All measurements are rounded to two
  decimals after extraction.
