# Trump Ultimate — tower placement is not fixed at activation

Isolated original-roster candidate. Characterization only; no runtime, assets, balance, shared hooks or release changes.

- Tower chooses caster-range enemy clusters or facing fallback at +42, caster recovers +78, tower impacts +81. Stationary with caster X120 facing left: X760 acquires tower and takes effective 24.5, X761 is excluded. When facing right with no acquired target, the stock fallback tower at X380 still legitimately strikes X830 (8.94348), which is outside the caster acquisition radius. Therefore the caster-centered acquisition radius alone is not a valid opening footprint.
- Real linked PvP, identical cue IDs/no page errors: opening X745 walks right and escapes (650/650), opening X770 walks left before placement and takes 19.656 (630.344/630.3); stationary X760 takes 19.656 (630.344/630.3); neighboring X761 is unhurt. PvE original 44 at +81 and no PvP cinematic; independent protection preserved. Original 15 PvP/PvE traces, wall scopes, two damage tiers, and real dual five slots passed separately.
- An accurate native snapshot needs the caster's actual enemy team/cluster ordering and fallback center, not only a generic XY radius. Current per-role stage callback sees the anonymous origin and a single fighter, not caster/team ownership; mirrored overlapping or team fights prevent safe inference. Changing selection/scope or adding an unauthorized shared stage hook was not attempted. Existing long-lived tower obstruction remains untouched.

Reproduce: node tools/trump-ult-original-characterization.js http://127.0.0.1:53171/ --online ; node tools/trump-51.js http://127.0.0.1:53171/ --online. Logs %TEMP%/smog-ult-trump-{characterization,old}.log. Count stays 29/51.

## Required adapter for a defender-only tail

A disposable runtime-only fixture test (no game edits) then tried the current profile with the correct defender supplied in advance. The original caster recovers +78 and deals 24.5 at +81. Holding through +78 retains original recovery but cancels the source and deals zero. Setting recovery +81 still deals zero, because caster update cancels the stage before the tower ticks on that same frame. Only moving caster recovery to +82 restores the original +81 damage, which is not the allowed defender-only fix.

A same-world mirrored FFA fixture also proved identical origin and defender arguments are insufficient: two Trumps share the same XYZ/facing; changing only which is casting produces native tower X120 or X750 from the same roster/protection state, while the same X900 defender is outside or inside, respectively. The profile receives exactly two arguments and neither identifies caster.

To implement the requested exact fix, existing shared stage plumbing needs two opt-in capabilities, without changing default behavior: give the role the actual caster/opening opponent snapshots for selection, and support a bounded fixed-source anchor tail after caster recovery to settle and release on +81. A post-step snap or caster-state spoof is not equivalent: it can allow the input action to start before snapping, or it changes caster recovery. No shared changes were made.

Additional repro: node tools/trump-ult-stage-prerequisites.js http://127.0.0.1:53171/ .
