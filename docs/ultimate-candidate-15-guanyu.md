# Ultimate candidate 15 — Guan Yu / Oath of the Green Dragon

Isolated original roster only; baseline c50713e. Not pushed, merged or deployed.

The original three crescents use clamped forward centers 96/201/306, shared Y semi-axis 55, and the same ellipse hit margin as hkArea. The fix snapshots their union and centers at activation, then keeps each target fixed through its own last eligible crescent. Eligible hits still traverse the normal protection and damage-cap path; the same victim can spend only the original cap, and an originally outside fighter is ineligible even when moved into the crescent later. Existing ward, attack art, sweep intervals and PvE scheduling remain intact. The third cue still runs if target HP damage has already exhausted the cap. The only runtime change is in heroes/guanyu-redesign.js.

- Original module injected into Chrome: no opening lock; after its initial dash the overlap fixture took just one hit / 19.2 HP and a fighter originally behind could cross into the path. The before/after PvE control matched exactly: three hits, 121.2 HP, first/last at simulated frame deltas 63/115, no PvP-style cinematic or target lock.
- Candidate training: overlapping distance +201 takes two damage events and exactly 28 HP under the existing budget. Outer axial boundary +419 receives 19.2 HP at its last crescent, +420 misses. Depth +55 hits at its actual (second) crescent and unlocks there; +56 misses. Behind and late-entry remain unharmed/unstunned. Ordinary dash doesn't stop a valid hit; an independent long invulnerability still prevents damage and control.
- Actual linked Chromium: identical cue IDs and pre-impact lock through host movement/jump/dash. Overlap HP 622/622, maximum edge HP 630.8/630.8. Outside could move and remained at 650. Both left the cast.
- Existing real render-layer test passed in PvP/PvE and across mirrored positions: ward and crescents in front of model, guide below, HUD above; local PNG captured by harness.
- Local files: %TEMP%/smog-ult15-original.log, smog-ult15-pulse.log, smog-ult15-render.log and smog-ult15-guan-screen.png.
- Reproduce: node tools/guanyu-ult-lock.js http://127.0.0.1:53171/ --online. For exact before/after use original file from git show c50713e:heroes/guanyu-redesign.js and --baseline=<absolute JS path>.
- Candidate cumulative: 15/51 newly authored and verified Ultimate-only; no real phone/human, remote physical device, full character or production acceptance.
