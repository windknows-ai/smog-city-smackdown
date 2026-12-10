# Van Gogh Ultimate — opening lock not accepted

Read-only game checkpoint on runtime d7dc9e1. Status remains 29/51. No game/asset changes or release.

- Real linked two Chromium instances passed prior Q/E/R effects, F and Ultimate shared cut-in/title/audio. This is not acceptance of the new locking rule. Real host Down input let the fighter move out of the fixed painted ribbon after the cue at y >455; both peers stayed at 650 HP. The stationary inside control lost HP (first 648.1475/648.1).
- Original native geometry is a strictly under 48 Y distance from its curved centerline, plus the original front/range limit. Sub-pixel tests both sides confirmed the exact edge (0.1 units in: lost 18.525 HP; 0.1 out: zero). Stationary opening outsider: zero. Move the same initially-outside fixture inside after t=24: 16.6725 HP lost across nine ticks. Scripted position injection is deterministic native evidence, not another linked-player result.
- Identical caster and target XYZ/facing result in different hit eligibility: neutral fired ribbon stores bend 0 and gives zero damage, genuine Down held at the start stores bend 111 and gives 18.525 HP. PvE control: ten hits for 49.6375, no PvP cut-in.
- Current shared acquisition passes only opening x/y/z/face, no input context. Guessing aim from facing, widening to a union of all bends, or forcing neutral would change the authored footprint or allow a wrong lock. Existing hero handler only observes held aim once play resumes (t=1), after other actors can resume depending on iteration order. No case is marked pass based on a role-local after-the-fact snapshot. A small shared immutable opening-aim capture is one possible future decision, but was not authorized and was not changed.

Evidence: both-browser run in `%TEMP%/smog-ult30-vangogh-original.log`, native exact edge/direction/late-entry log `%TEMP%/smog-ult30-vangogh-timing.log`, screenshots `%TEMP%/smog-ult30-vangogh-shots`.

Reproduce: `node tools/vangogh-ult-original-characterization.js http://127.0.0.1:53171/` and `node tools/vangogh-redesign.js http://127.0.0.1:53171/ --online --shots <output-directory>`.
