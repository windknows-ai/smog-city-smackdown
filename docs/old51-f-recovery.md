# Old-roster F recovery candidate

Baseline is the exact public runtime at 2d1526c (includes 1a73bee PvP F defender holding). Candidate is isolated and has not been deployed or merged. No new-role integration. This shortens the **trailing cast action lock**, not necessarily total time from pressing F. If baseline recovery had N full simulation frames, new recovery is floor(N/4). F cinematic pauses, energy/cooldown, hit callbacks and independently running world effects are not edited.

- Default F recovery begins after the authored release callback. Newton, Darwin, Tesla, Shakespeare, Mendeleev, Naiwa and Qin have windup ticks checked against that anchor. Effects that run independently after release stay scheduled.
- Bruce Lee retains all rank-dependent kicks; Edison retains all trial launches including the rank III success; Churchill retains all four swings. Mbappe remains in cast through the shot, which is committed at caster frame 22 (effect age 21). Da Vinci retains caster-dependent spin pulses through the originally locked window; rank III had no separable recovery before original unlock.
- The finishing cast poses for Carney's carbon drop (18), Gojo's merged release (31), and Odin's throw (24) precede the reduced recovery boundary. F-local PvP cinematic cues and authored artwork clocks are unchanged; recovery-body posture naturally gives way sooner to the next action.
- Bolt and Earhart release from their own active hooks without trailing lock. Jobs is the uncovered shortening exception: the existing afterCast handler can deliver a second cap-shared hit at frame 28. Retaining that phase means the lock is unchanged, including single-hit and no-target outcomes. Do not claim 51/51 shorter or change his second-strike timing/counterplay without resolving this.
- Musk's original F recall releases at activation, so its 10-frame follow-up lock is reduced to 2. His E recall is still 10. Reload/cost/CD/recall windows are not edited.

## Interaction with shipped defender hold

The existing owner check ends the stop on the tick after actual caster exit, not a fixed historic frame. Shortening pure recovery therefore releases opposing input earlier too; it still spans the committed body, without changing active F hit timing. No new stop, time scaling, range bypass, or F policy is added. Keeping historic defender duration after caster unlock would require a separate timer or another mechanic and is not part of this candidate.

Local WebRTC A/B (live native input and only a loopback signaling shim): Tesla F in both host and guest roles closed at +56→+36 and defenders moved on +57→+37. Four independent 2v2 clients verified ally movement, both opposing fighters held through the committed ray, identical in-range ray result at +30 (650→634 HP), out-of-range fighter remained at 650 HP, and the opening committed Y snapshot remained 400.25. Use tools/pvp-f-cast-stop-linked.cjs, default candidate +36; set F_TESLA_CAST_END=56 on the pinned baseline, with local relay as documented in docs/pvp-f-cast-stop.md.

## Evidence

- tools/f-recovery-ab.cjs compares two real Chromium runtimes with deterministic training inputs: all 51 legacy characters in PvP rank I and in PvE I/II/III, 204 casts. 191 reduced, 9 with zero separable tail, 4 Jobs unchanged. Matrix asserts amount using the last active frame, entry, F cue duration, energy, cooldown, same damage callbacks and nominal effects under scripted geometry. The Guan Yu separate position-dependent crossing cue is not forced to happen on an identical frame in this generic target fixture; movement changes can move when a creature reaches the gate.
- tools/guanyu-gate.js passed dedicated native PvE/PvP crossing geometry (both facings, stationary, jump, teleport, initial impact and repeat protection).
- Jobs proc/no-proc/whiff/late entry A/B: callbacks 12+28, 12, 12, 12+28; expiry 28 in all executions. An out-of-range target moved in via fixture at +20 took 20 damage from only the repeat. Without that move or proc the whiff dealt zero. There are no trailing frames after the last possible strike. Tesla movement test verifies held Right moves during the eliminated recovery instead of just reducing a config value.
- tools/wukong-cinematic-online.js passed real two-browser private-room guest F and host Ultimate, authored drawing on both, with exact final sampled HP 630.2 and 615 respectively in both builds. The clock observations are sampled by the renderer and varied by one frame; not a sim-tick equality assertion.
- tools/pvp-cinematic-clock.js still reports its existing simultaneous-ult-vs-F intent assertion on both the exact baseline and candidate. It is not a new mismatch or a pass; this change does not alter that scheduler.
- No human/physical testing, all-character linked run, or deployment. Other lines are not part of this candidate.

## Measured old → new trailing simulation frames

| Hero ID | PvP I | PvE I | PvE II | PvE III |
|---|---:|---:|---:|---:|
| ranger | 20 → 5 | 20 → 5 | 20 → 5 | 20 → 5 |
| musk | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| mrbeast | 10 → 2 | 10 → 2 | 10 → 2 | 10 → 2 |
| greta | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| carney | 4 → 1 | 4 → 1 | 4 → 1 | 4 → 1 |
| leijun | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| ronaldo | 28 → 7 | 28 → 7 | 28 → 7 | 28 → 7 |
| jackma | 10 → 2 | 10 → 2 | 10 → 2 | 10 → 2 |
| ponyma | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| trump | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| biden | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| newton | 24 → 6 | 24 → 6 | 24 → 6 | 24 → 6 |
| einstein | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| darwin | 18 → 4 | 18 → 4 | 18 → 4 | 18 → 4 |
| davinci | 1 → 0 | 1 → 0 | 1 → 0 | 0 → 0 |
| picasso | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| curie | 20 → 5 | 20 → 5 | 20 → 5 | 20 → 5 |
| tesla | 26 → 6 | 26 → 6 | 26 → 6 | 26 → 6 |
| mozart | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| shakespeare | 18 → 4 | 18 → 4 | 18 → 4 | 18 → 4 |
| brucelee | 10 → 2 | 10 → 2 | 12 → 3 | 11 → 2 |
| confucius | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| mendeleev | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| edison | 15 → 3 | 15 → 3 | 9 → 2 | 3 → 0 |
| bolt | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| lincoln | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| earhart | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| vangogh | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| turing | 10 → 2 | 10 → 2 | 10 → 2 | 10 → 2 |
| jobs | 28 total, unchanged | 28 total, unchanged | 28 total, unchanged | 28 total, unchanged |
| gates | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| jensen | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| churchill | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| yuan | 14 → 3 | 14 → 3 | 14 → 3 | 14 → 3 |
| washington | 30 → 7 | 30 → 7 | 30 → 7 | 30 → 7 |
| buffett | 24 → 6 | 24 → 6 | 24 → 6 | 24 → 6 |
| naiwa | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| qin | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| yuanzhang | 12 → 3 | 12 → 3 | 12 → 3 | 12 → 3 |
| lubu | 13 → 3 | 13 → 3 | 13 → 3 | 13 → 3 |
| guanyu | 15 → 3 | 15 → 3 | 15 → 3 | 15 → 3 |
| hawking | 15 → 3 | 15 → 3 | 15 → 3 | 15 → 3 |
| wright | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| altman | 15 → 3 | 15 → 3 | 15 → 3 | 15 → 3 |
| oppenheimer | 16 → 4 | 16 → 4 | 16 → 4 | 16 → 4 |
| naruto | 18 → 4 | 18 → 4 | 18 → 4 | 18 → 4 |
| gojo | 6 → 1 | 6 → 1 | 6 → 1 | 6 → 1 |
| wukong | 19 → 4 | 19 → 4 | 19 → 4 | 19 → 4 |
| zeus | 19 → 4 | 19 → 4 | 19 → 4 | 19 → 4 |
| odin | 5 → 1 | 5 → 1 | 5 → 1 | 5 → 1 |
| mbappe | 8 → 2 | 8 → 2 | 8 → 2 | 8 → 2 |
