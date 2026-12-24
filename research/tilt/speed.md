# Should a slow downward tilt count as Got it?

**Try a downward speed requirement while keeping Pass unchanged.** A player
reports that drifting down to the trigger feels like an accidental answer,
while tilting up feels natural across speeds. Start a playtest at 150°/s
down and 0 (disabled) up. Keep the existing ±45° angles. This is a playtest
setting pending validation.

Leave [#46](https://github.com/will-langdale/boncesense/issues/46) closed.
Its proposed speed-based rearming would let a gesture begin away from upright.
[PR #71](https://github.com/will-langdale/boncesense/pull/71) recovered a
missed repeat by widening neutral to ±20°. The remaining question is whether
an **already armed** angle crossing should score. The earlier
[experiment](https://github.com/will-langdale/boncesense/blob/main/research/tilt/findings.md)
would score fast gestures earlier at 30° but still accept slow ones at 45°.
That fallback would preserve the reported problem.

## Evidence at the instant of decision

Run `bun research/tilt/scripts/speed.mjs /path/to/exports/boncesense-calibration-*.json`
with the four original S001–S004 exports outside Git. The replay compares live answers and timestamps against the experiment and
fixes the baseline at #71 (0° rest, ±45° triggers, ±20° neutral, 120 ms dwell,
300 ms cooldown). It uses orientation timestamps continuously across prompts.
The 32 nods and 34 passes reproduce the baseline counts. These are inferred
gestures from one player, three portrait sessions and one landscape session.

| Outward speed at crossing, trailing 100 ms | Minimum | Median | Maximum |
| --- | ---: | ---: | ---: |
| Down / Got it | 264°/s | 456°/s | 625°/s |
| Up / Pass | 162°/s | 454°/s | 595°/s |

The earlier study reported median **peak** speeds of 520 and 469°/s.
A peak can come after the decision. Here the typical speeds are almost
identical, but the slowest passes need more room.

| Minimum °/s | Kept with down only | Kept with both directions |
| ---: | ---: | ---: |
| 0 | 66 | 66 |
| 100 | 66 | 66 |
| 150 | 66 | 66 |
| 200 | 66 | 64 |
| 250 | 66 | 64 |
| 300 | 65 | 61 |

At 150°/s both approaches also keep 66 over 150 ms. At 75 ms one pass lacks
enough history and a shared gate keeps 65. The window matters. Use one
estimator with independently switchable floors. There is no evidence yet
for fitting two nonzero values or exposing two sliders in
[#70](https://github.com/will-langdale/boncesense/issues/70).

## Playtest decision rule

1. Use the game's signed angle from vertical. At the first armed crossing,
   take the oldest contiguous reading in the last 100 ms. Multiply the
   angle change by the direction (−1 down, +1 up) and divide by elapsed
   seconds. This is average outward angular velocity. It discounts reversals
   and avoids treating a twist or a single acceleration spike as intent.
   Angular acceleration measures change in velocity and amplifies noise.
2. Require at least 60 ms of history with no gap above 50 ms for a gated
   direction. These are provisional sampling safeguards. Reject unknown
   speed there. Clear history on reset or sensor changes. Check sparse
   devices because this can suppress real gestures.
3. Require 150°/s down (15° of net travel over a full 100 ms). Score up
   on angle alone. Consume either crossing even if rejected, then apply
   the same cooldown and neutral dwell. A slow drift followed by a deeper
   flick therefore needs a return first. Test whether this feels acceptable.

The script checks synthetic 30°/s and 250°/s ramps through 45° into a hold
in both directions. Only the slow downward ramp is rejected. The recorded
incidental scans already stayed below 45°. **No labelled slow accidental
crossings establish a false-answer reduction or an optimal cutoff.**

Before adopting the playtest setting permanently, record labelled slow repositioning past 45°,
deliberate slow and quick answers, pauses near 45°, holds, returns and
repeats in both directions. Compare angle alone with 100, 150 and 200°/s
down and a shared 150°/s gate on held-out players. Track false answers per
minute, misses, duplicates, missing history and latency by direction.
Cover portrait and landscape on iOS and Android. Test gravity fallback
separately given the opposite-direction errors reported in #71's research.
