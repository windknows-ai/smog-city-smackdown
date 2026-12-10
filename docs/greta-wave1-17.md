# Greta Wave 1 candidate

Formal baseline: `526f319`. Isolated role-local commits: `db35c5c` clean PvP E control; `4e6eaaf` authored wooden-sign poses and sounds; `4c1a6e2` distinct shield response. No production or merge. Layered test evidence is scoped by revision.

| # | Finding / candidate verification | Remaining |
|---|---|---|
| 1 | All five casts exercised in local PvE I/III and PvP and linked PvP. March/command/defense/moving cleanup/AQ-finisher are distinct jobs. | No human balance signoff. |
| 2 | F local fixed-camera and I dedicated cinematic separately verified; linked frozen world, same cue IDs, live settlements; no PvE world hold. | Same combined ship build retest. |
| 3 | Greta skill subjects retain old artwork; four sign-action frames made using existing Greta source style and their alpha WebP resources. | Side-by-side large-roster art acceptance. |
| 4 | Do not resize the character model or change the hitbox; authored action art uses existing actor foot/scale origin. | Full roster silhouette/anchor matrix. |
| 5 | Q/E lateral just inside/outside, F placed contact, R real attack direction, E guard/dash/range/absorb, and I hit proved. | Full XYZ movement/jump and escape matrix. |
| 6 | Previous four Greta kinematics looked like walk/hop with a carried sign instead of dedicated basic impacts. New native L1–L3 use authored two-handed thrust, H uses authored overhead sign slam; distinct wind-up/contact frames. Full chain and H dealt damage through normal inputs in both modes and rendered all four assets. | Charged/air branches and same-version human judgement. |
| 7 | Passive banked five Resolve stacks after standing and consumed those stacks on actual basic contact. | Competitive assessment. |
| 8 | Passive and real native chain proved. Longer E can enable follow-up; existing damage/cap preserved. | Fair player-confirmed route and repeat defense. |
| 9 | Fifteen controlled traces record actual cost, cooldown and settled damage; no economy/balance or PvE logic changes. | Comparative per-mode human balance. |
| 10 | Five native cast poses and actual resolved effects passed; new light/heavy wind-up and contact renders used in runtime. | Complete visual end-to-end cross-platform recording. |
| 11 | Q/E depth boundary and full-depth F art footprint verified; F effect stops at measured side edge. | R/I topology, all XYZ modes, new basic precise visual reach under overlap. |
| 12 | Real local F effect retains clear distant pixels, separate painted barriers/pennants and I. No shared rendering-order replacement. | Multi-player dense overlap review. |
| 13 | Existing resource-building and environmental role preserved; no new shared mechanics or homogenous fighter system. | Comparative human matchup. |
| 14 | Existing authored skill WebAudio master signal verified; Greta normal/heavy use different sign audio. Native clean hit, partial guard, absorbed shield and empty attack selected their own routes. | Player-device recording/listening and final rendered multiplayer QA. |
| 15 | Not authorized as a test substitute: no human data. | Remains explicitly open. |
| 16 | Dedicated PvP E on grounded clean contact controls for 90 actual combat frames, both clients see hurt then recovery. Guard, ordinary dodge, full absorption or behind do not force the 40-unit shift. Original PvE fear/6.72 baseline preserved in the fixture. | Expanded actual-archetype PvE control duration and mobile. |
| 17 | All native PvE solo and 1v1 linked runs use no teammate and all five pay off, including R self-defense. | Full playtest acceptance. |

## Reproduce / evidence
Candidate mechanics: `node tools/greta-cc-wave1.cjs` detects 90-frame actual release and clean-hit-only shove. Formal production baseline clean lost 3.2256 HP and shoved +40, but the guard and full soak also erroneously shifted +40. Candidate still loses 3.2256 on clean and shifts +40, guard chip is still 0.96768 without fear/shove, full soak receives 0 HP damage and no fear/shove. Both formal and candidate PvE fixture: damage 6.72 and original fear object, unchanged.

Run `node tools/qa-local-static.cjs 52584`, local QA relay with `PORT=52586 node tools/cdn-local-relay.cjs`, then `node tools/greta-51.js --online` with `GRETA_RELAY=http://127.0.0.1:52586/` and `GRETA_CC_ASSERT=1`. Initial old harness failed same U cloud assertion on the formal baseline and first candidate because pollution was queued after the changed fire offset; preload pollution before cast and observe maximum AQ during actual extraction. Updated 15-trace native and two-browser suites passed. R actual keyboard base/rear/spent/expired damage 2.1, one eligible front hit 1.05. Both player browsers saw phase lock and release. Full gameplay suite was verified on mechanics commit before presentation-only edits.

Latest gameplay payload presentation verified via `node tools/greta-basic-wave1.cjs`; it exercises both modes, damage, visible asset activation, and separated hit/guard/absorption/whiff sound events. Record directory away from repository: `Dot-QA/wave1-greta-17`, containing `baseline.log`, `cc.log`, `suite.log`, `basics.log` and `canvas/*.png`. PNG samples show art phase holds, not a claim of a whole recorded match.
