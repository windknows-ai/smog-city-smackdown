# Yuan Longping Wave 7 candidate

Cumulative base 3411de385207c0f41cfb2b49d3b9961ac72939d2. No live deployment or shared combat/campaign change.

## Native mechanics and direct comparison

- I retains accepted position/heading snapshot, one lane assignment per target, no late capture, normal independent immunity, and lane release on opening resolution. The sole dedicated control change is the **post-impact** grounded root: 90f for eligible ordinary targets in both modes, distinct from cinematic/position holding. PvP contact/position release +75/+123/+171 still matched baseline (mirrored +75 in the tested facing). Movement resumed +165/+213/+261 after the real pin. PvE ordinary +123→+213. Existing boss root was 18f and remained 18f; ordinary hit reactions continue independently. Protected/outside targets neither took damage nor gained a new root. Row hit damage unchanged (tested PvP 21.0268 and PvE 14.25). The existing painted seedlings bind marker follows the genuine root and expires on death/cleanse/end; no second overlay. Updated skill text explains assigned rows and no recapture.
- Q still retreats 160 and erects the 240f dike. Native swept moving inputs are blocked at front, but airborne and flank bypass remain. The positional obstacle does not add a status control timer. E still hits the front row with tested health loss 6.5 PvP / 15.2 PvE; out-of-depth and already-behind cases missed.
- R no-ally: self-heal 3.12 PvP / 7.8 PvE, own occupied paddy ripens, next native basic consumes +50% (2.130375→3.19556 PvP, 4.75→7.125 PvE). Ally case: heals both, prioritizes ally on its own paddy over self or closer non-field allies, ripens only that plot, verified actual ally first hit 1.15× and spent. No ally needed for core benefit.
- F refuses 49 energy, accepts and pays 50. No-plot caster fallback is functional: PvP 8.5215 damage +2.08 self-HP, PvE 19 damage +5.2 self-HP in controlled cases, no hidden plot creation. Existing ripe-only harvest retains unripe nursery and native signed cooldown and damage. Distinct local F protection and I full cue unchanged, no PvP time stop in Solo.
- Passive native stillness creates a real paddy; measured ordinary defence 6→5.1 PvP and 10→8.5 PvE, plus self recovery without allies. I heals caster and teammates and does not move field origin when ally portal moves the caster.

## Art and test evidence

Generated four ground light/heavy anticipation/contact poses from the actual approved Yuan body reference (hat, cream sleeves, cuffed trousers, sickle and off-hand rice preserved). Native canvas captured both frame pairs at the exact image aspect in both modes. Fighting skill diagrams, terrain/sickle/graft, film props and actor visibility kept. PvP L1 direct 2.130375, guard .63911, shield absorbed 2.130375 and zero HP, whiff zero. Separate sickle air, contact, guard and shield cues reinforce the same native combat events; browser WebAudio measured all tracks.

| # | Verified and limits |
|---|---|
| 1 | Real Q/E/R/F/I in both simulation modes, all five via physical keys and actual paired relay. |
| 2 | F local harvest vs I standalone full cue in both browsers, same ID/locked frame/HP and authored release. PvE no PvP freeze. |
| 3 | Original author-approved reference used, four dedicated assets; existing irrigation, field and terrain art preserved. Final artistic approval not claimed. |
| 4 | Same gameplay body/pivot and actual asset aspect traced; whole-roster compositional benchmarking not claimed. |
| 5 | Dike interaction grounded, airborne and flank; real E boundaries, F no-plot and ripe, I row seams/left-right and static range. |
| 6 | Native L1–L3 and H in both modes, anticipated/contact sprite pairs traced; standalone HC/air not separately certified. |
| 7 | Actual passive paddy creation, recovery and 15% incoming mitigation observed. |
| 8 | Real basic follow-up for self and ally R, ripe harvest, capped role payouts, no artificial tested guarantee of human conversion. |
| 9 | F measured 50-energy gate and damage/healing. Historical numbers preserved except intended dedicated root duration. |
| 10 | Paired/native scene and individual cast effect frames, distinct poses and independent I lanes. |
| 11 | Native terrain-first paint order, F local pixel footprint, E/dike/I actual borders. Exhaustive XYZ not claimed. |
| 12 | Field, caster and markers readable in native and linked captures, dense real 2v2 review pending. |
| 13 | Defensive paddy, front sweep, conditional ally boost and self-only harvest verified; competitive matchup results pending. |
| 14 | Actual cue routes clean/miss/block/absorption and F/I measured with WebAudio. |
| 15 | Human, true mobile and WAN not performed. |
| 16 | Dedicated ordinary I root measured at exactly 90 native ticks after row impact; protective exceptions shown above. |
| 17 | Actual no-ally value for all five plus seeded party ally/bonus cases; no unrelated role edits. |

Local replay: `node tools/yuan-wave7-control.cjs`, `node tools/yuan-basic-wave7.cjs`, `node tools/yuan-ult-opening-lock.js http://127.0.0.1:53888/`, and `node tools/yuan-redesign.js http://127.0.0.1:53888/ --online --audio`. Set YUAN_RELAY to local relay including trailing slash. Independent exact baseline on 53889 uses YUAN_BASELINE=1. No public endpoints.
