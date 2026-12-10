# Biden Ultimate — whole-arena rail does not meet opening position lock

Isolated original-roster candidate. Characterization only. No gameplay, asset, balance, shared code or deployment change.

- Original train crosses the entire street depth in both directions; in the closed arena no native range-excluded position was manufactured. Deterministic left edge, middle and right edge outward contacts occur at frames 49, 64 and 78; caster recovers at 78. At the left edge the return train finds the fighter at frame 137 (59 frames after recovery). The first contact already fills Biden's native 24.5 PvP cap in these fixtures, so return contact adds zero. At center and right in the native trace the return also did not produce an eligible contact, which is a separate observation, not proof of a cap bypass defect.
- Three real linked rooms validate shared cue IDs and both street edges. After the cue an initially eligible defender supplied ordinary Left input and moved over 30 units before first damage; matched final HP 628.48235/628.5. The left and right opening edges also settle on both peers (625.5/625.5 and 628.48235/628.5). No page errors. Separate legacy real dual-client Q/E/R/F/I and original fixture/art tests passed.
- Independent protection untouched; stationary protected target loses zero. PvE records two damage events at 64 and 118, totaling 45.225 in the training fixture, with no PvP cinematic.
- The current stage implementation cannot retain the same whole-street outward/return timeline after caster recovery. Locking only until the first impact would omit the authored second pass; speeding up the train or extending caster recovery would materially change native play. No role-local gameplay change made.

Reproduce: node tools/biden-ult-original-characterization.js http://127.0.0.1:53171/ --online and node tools/biden-51.js http://127.0.0.1:53171/ --online. Logs %TEMP%/smog-ult-biden-{characterization,old}.log. Count remains 29/51.
