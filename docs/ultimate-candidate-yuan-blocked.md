# Yuan Longping I — blocked, original behavior reproduced

Runtime base: c0ebf01; observation-only checkpoint. No gameplay, assets, PvE, shared code, production, or release changes. Cumulative successfully verified revised originals remains 29/51.

| Observation | Original runtime |
| --- | --- |
| Cast-local response | Field appears at combat frame 42 already at field tick 1. |
| Damage | Lanes 1/2/3 land at field ticks 34/82/130, i.e. frames 75/123/171 from start (1.25/2.05/2.85 simulation seconds at 60 Hz). |
| Caster recovery | Idle at frame 78. The second/third hits thus occur 45/93 frames after the caster has recovered. |
| In-range escape | Real linked Chromium host used Left after field tick 44 from lane 2 to already-passed lane 1. Both peers stayed at 650 HP. |
| Late capture | Local deterministic fixture started a target at x=960, outside opening footprint of caster x=280; placing it in lane 3 after field tick 106 causes one new hit at field tick 130. Stationary outsider remains unharmed. This case uses fixture coordinates rather than actual opponent input. |
| Existing presentation | Both peers saw original synchronized F and I cut-ins and stable clocks; original I standing-test HP 628.973/629. Existing Q/E/R visual linkage and PvE mechanics probe passed as baseline only. |

Original player control and dynamic lane reacquisition violate the revised I rule. Exact X/Y/Z lock through native lane times cannot be implemented as a simple per-role profile using the shared current architecture: activeUltStage cancels as soon as caster leaves 'ult', before lanes 2/3. Sustaining a separate target-only lock would require a shared lifecycle exception or a new rule. Holding caster longer changes original recovery; pulling lane timing forward changes original cadence. Both are outside this checkpoint. No player-facing fix or final acceptance. Rough timing at 60 Hz for an opening capture from resume through the native final pulse is 2.85 combat seconds, in addition to the cinematic; a design that first removes the 42-frame old windup but retains field spacing still needs more than 2.1 s post-cue. Human pacing, timing policy and broader hardware/WAN checks remain pending.

Reproduce with the same runtime:
- node tools/yuan-ult-original-characterization.js http://127.0.0.1:53171/
- node tools/yuan-redesign.js http://127.0.0.1:53171/ --online --shots <output-directory>

Evidence: smog-ult30-yuan-timing.log, smog-ult30-yuan-original.log, smog-ult30-yuan-original screenshot directory.
