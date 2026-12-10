# Newton, Mozart, and Washington: opening-only Ultimate lock

Isolated old-51 candidate based on `2e25380`. The original stage scheduler now supports an opt-in first-hit positional tail, separate from the immutable set of eligible opening targets. Only these three Ults opt in. A late entrant isn't eligible in any later part of the same cast. The normal control clock, caster recovery and independent damage protections remain intact.

| Hero | Main attack | Independent contacts after release |
| --- | --- | --- |
| Newton | First fruit, +94 native combat frames. Opening orchard footprint uses the native 640 weighted range and nearest legal target at first launch. The short lock drops for other captured candidates when the first fruit chooses. | Later fruit are launched after opening impact and carry 30 playable frames of visible warning for a fixed 54×34 landing ellipse, not a following mark. Movement within the orchard can evade the specific landing spot. Original repeating six-frame cadence after resumption, source cap and entire PvE mechanic remain. |
| Mozart | First of eight bars, +80, uses opening position and original weighted range. Mozart recovers at +42 and can still accent the score. | Bars 2–8 use normal live caster range and accent selection. The real range is visible 15 frames before each later beat in PvP; later pulses do not position-lock. PvE draw timing unchanged. |
| Washington | Six units deploy at their committed formation. Each opening ground opponent is held only through the first actual warned native strike attempt against them (center +82; x699.8 edge +110), or a bounded safety expiry. | Ordinary later squad tracking, fixed targeting tells, command, leash, and independent defend/escape remain. Later unit strikes do not renew the position lock. |

Native keyboard fixtures and independent browser relay rooms: `node tools/late-ult-opening-first.js http://127.0.0.1:53425/ newton --online` (also `mozart` and `washington`). Native stationary standard target total 28 / 28.8 / 35; same edges from opening and independent protection preserve no-damage outcomes. Actual final linked output is required to count a pass; no human/device or production check.

## Measured verification

- Native pre-impact escape, stationary range edge, one unit outside, late entry, post-impact walkout, and separate active protection tested for all three heroes. The three pure native PvE traces are identical to `2e25380` in timing, render-effect list and damage (fixture totals 324.88 / 34.776 / 111.24).
- True linked two-Chromium pairs: each hero ran four cases (stationary opening target, opening-edge walkout, stationary outsider, late entrant). Stationary Ultimate loss was 28 / 28.8 / 35. Edge walkout after the committed impact retained only the first Ultimate loss 3.84 / 3.6 / 9.99, reaching x930. Both outsider cases received 0 **Ultimate** damage and both displays agreed at normal HUD precision. Newton's late entrant did take 3.84 from an unrelated native passive; the trace verified no Ultimate source on that hit. This distinguishes actual source behavior from an initial HP-only assertion.
- Rerun evidence: `%TEMP%/smog-first-stage-candidate-{newton-confirmed,mozart-anchor,washington}.log`. This does not count the remaining four move slots, human/phone testing, or combined roster integration.
