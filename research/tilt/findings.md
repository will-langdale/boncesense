# Tilt detection findings

## Recommendation for gameplay

[The six original angle and timing settings](../../src/tilt-defaults.ts) are fixed for all players.
Use the signed angle of the screen relative to vertical, offset by the resting
angle. Pass at +45°. Got it also requires [downward speed](speed.md) of at least 150°/s over the last 100 ms. Requiring a return to a narrower
neutral band prevents a held gesture from scoring repeatedly.

| Setting | Value | Evidence |
| --- | ---: | --- |
| acceptAngleDeg | −45° | Smallest substantial nod reached 54.8° |
| passAngleDeg | +45° | Smallest substantial pass reached 59.55° |
| restingAngleDeg | 0° | Vertical reference until individual calibration is validated |
| neutralAngleDeg | ±20° | A repeat nod recovered only to −17.7° before the next nod |
| neutralDurationMs | 120 ms | Existing dwell worked with the wider neutral band |
| cooldownMs | 300 ms | Existing minimum delay before dwell can begin |

The earliest rearm is 420 ms after a trigger. The game permits a later sample
to leave neutral after the dwell interval for devices reporting only changes.

## Initial cohort, S001–S004

[Run the analysis](README.md) to reproduce the descriptive statistics.
One participant completed four sessions, three at 0° screen rotation and one
at 90°. The 40 exercises include 80 seconds of no-answer prompts. The 69
peaks comprise 66 substantial candidates, two incidental scans and a small
opposite-direction rebound. Five substantial peaks disagree with a prompt
near its start and one nod occurs later in a pass prompt. Keep those cases
visible when interpreting the results.

| Movement | Count | Median magnitude | Sample variance | Median outward peak speed | Median recovery |
| --- | ---: | ---: | ---: | ---: | ---: |
| Nod | 32 | 79.59° | 114.57 deg² | 519.55°/s | 298 ms |
| Pass | 34 | 72.65° | 66.28 deg² | 468.69°/s | 371 ms |

The old detector matched 65 of 66 substantial peaks and fired at both
incidental scans (−39.69° and +23.34°). The new detector matched all 66
and ignored both scans. It triggered a median 49.6 ms later across 65 shared
hits (90th percentile 66.7 ms). A 50° cut also covered all candidates, while
55° excluded one. The 45° choice leaves room for shallower gestures.

Recovery after a default trigger ranged from 149 to 733 ms, with median
329 ms and 90th percentile 534 ms. A fixed 300 ms timer could expire while
the phone is still tilted. Keep position as the main rearm condition.
The exact dwell and cooldown values have weaker support than the angles.

## Confidence and next experiments

The replay supports these changes for this participant. The same traces
informed the defaults and evaluation, and the prompts do not label individual
answers. The match count cannot estimate accuracy for new players. Sampling
gaps reached 235 ms, exceeding the dwell time. These measurements cover the
orientation path only. In preliminary replay, acceleration including gravity
also produced opposite-direction triggers during fast movement. Validate the
motion fallback independently before relying on the same thresholds there.

- Collect independently labelled repetitions, shallow gestures, posture
  changes and longer no-answer gameplay across players and devices. Hold out
  whole participants. Report misses, duplicates, latency and accidental
  answers per minute with participant-level uncertainty.
- Compare 45° against an earlier 30° trigger with outward speed ≥150°/s
  over 100 ms, retaining 45° for slower movement. The early trigger is
  experimental. Test on fresh traces before introducing a speed setting.
- [Issue #70](https://github.com/will-langdale/boncesense/issues/70) tracks
  fitting these six settings from a player's calibration exercises.
