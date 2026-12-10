# Ronaldo Ultimate — opening lock not accepted

Isolated original-roster candidate. No gameplay, balance, art, shared code, or production change.

- Native tier I launches exactly six balls at frames 42, 49, 56, 63, 70 and 77. Caster recovery is frame 78. Near damage completes at 82; true rear edge ends at 116; far front ends at 122. All accepted stationary runs respect native 35 total cap. The golden seventh shot belongs to tier II and was not introduced into tier I.
- Rear static acquisition edge is x190 with caster x800 facing right and a launch x830; x189 is outside. Native front X880 with caster X120 remains eligible because a ball advances before it initially acquires the target. A simple caster-centered 640 circle would shrink original forward reach. Opening rear outsider moved in after frame 55 receives 30; ordinary non-dodge protection gets zero.
- Linked Chromium peers shared the cinematic cue but let a rear inside defender walk out to x30 without damage (650/650). Standing at exact qualifying edge lost 35 (615/615); standing one unit outside stayed at 650/650. A fighter originally outside who walked into reach after frame 52 lost 18 (632/632). Both peers agree; no JS errors. Native PvE retained six impacts (48.216 HP in the fixture) without the PvP cue.
- Legacy 15 Q/E/R/F/I fixture checks and old tier-II golden shot test passed separately. That is not the activation-lock standard.
- Existing shared stage ends with caster recovery. Extending recovery 44 frames or materially advancing the native launch/coverage would change existing behavior; no timing-preserving role-local fix was attempted. The candidate count remains 29/51.

Reproduce: node tools/ronaldo-ult-original-characterization.js http://127.0.0.1:53171/ --online and node tools/ronaldo-redesign.js http://127.0.0.1:53171/. Logs: %TEMP%/smog-ult-ronaldo-characterization.log and %TEMP%/smog-ult-ronaldo-old.log.
