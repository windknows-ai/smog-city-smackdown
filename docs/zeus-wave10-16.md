# Zeus, Wave 10 controlled engineering validation

Pinned base `95e79fdfc0971e6fd39df26c4f8e94903d90de90`; isolated candidate `bbc2c7d5661f2d580c04bedd73ed1454c24f5d34`, files `heroes/myth.js` and Zeus-only draw/audio routing in `index.html`. No new assets, no deployed change, no global state/network changes or Claude-owned content.

| Check | Controlled evidence |
| --- | --- |
| 1 | Physical Q bolt on one position; E angular progression across staggered sides; R retreats while a delayed old-position cloud pops; F consumes accumulated charges into three delayed strikes; I captures original overlapping repeat strikes. |
| 2 | Existing F local scene had actual cue, actor motion and audio but omitted the local world VFX callback. Added painted local arcs inside the existing camera clip using existing fork/braid/sheet assets; F still no full-screen cover. I painted cut-in/cue retained, native PvE no PvP body freeze; existing ordinary and reduced-motion test profiles unchanged. |
| 3 | Reviewed all Q/E/R/F/I focal VFX via actual Canvas. Original 12 painted poses/fork/crest/cloud/braid/canopy/sheet remain. Painted lightning and its ground branch use same family. Thin true extent guide is only gameplay warning and standard tiny hit effects are not used to fake the limb/weapon/strike. |
| 4 | Idle player sprite actual draw heights 122 px each Zeus/Odin/Tesla/Einstein/Qin; body dimensions unchanged. |
| 5 | Native physical range and 24 actual mirrored sparring movement paths (approach, retreat-depth, depth-out) for Q/E/R/F. Q/E/R can be avoided in the tested movement path, F maintained two cells on paths still intersecting after its own time handling; over-depth misses. Native vertical lightning can reach a jumping target with its warning still at true footprint; no new unbounded lock. |
| 6 | Native J/K dealt 2.184/8.736 PvP in reference fixture. New distinct painted flashes and audio for J/charged K; both facing samples preserve one living fighter pose per real swing (no overlapping generic afterimage). |
| 7 | Measured R displacement−88, and false condition (target already outside, dashing, guard, barrier, down, or aerial native no grounded reaction) receives no new dedicated control. Clean affected hits alone get hold. |
| 8 | Real Q/E/Q stores exactly three charges. Single-edge F 6.9888→10.92 PvP, consumed all charges. On 3-cell overlap both 0 and 3 remain 20 budget; extra charge helps individual hits, does not bypass cap. |
| 9 | Grounded PvP Q7.8624, E10 total at tested 2 overlap, R5.6784, F20, I35; PvE 18.72 / 25.0848 / 13.52 / 50.4192 (no charges) / 107.1408. Existing skill cost, cooldown, cast and delayed timings retained. |
| 10 | Local scene uses current gather/conduct world body, with F lingering once existing body ends; I cinematic sole painted pose then original native field. No duplicated previous pose or extra delay inserted. |
| 11 | Skill ellipse traces exact X/Y margins including physical R retreat from old cloud. Native I nine edge/protection cases preserve +510 X hit / +511 miss, +112 Y hit / +113 miss, independent guard/invulnerability behaviors and no late reacquisition. |
| 12 | Native screenshots F local blue and charged cloud branch stay beside the hand and do not cover body or HUD; I single body and painted canopy, 17 actual captures including left/right basics. |
| 13 | Actual distinction from Odin raven marks/sentry and Tesla's entity-assisted defense/control: Zeus plays delayed same-element cells, a retreat cloud and a cast-local charge budget; linear runs that dodge the ground strike do not create charge. |
| 14 | Real WebAudio analyzer: eleven distinct basic/contact/cue render peaks including Zeus F/I, not external microphone/hardware verification. |
| 15 | Excluded: no human, WAN, physical phone. |
| 16 | Clean R effective pre/post duration: PvP 18→90 actually denied frames, ordinary PvE 36→90. Follow-up normal hit cannot cancel the remaining hold deadline in either mode. Modeled unarmored boss retains 36 native hitstun, armored boss remains unflinched until ordinary poise should break; no extra dedicated CC applied. Fully absorbed PvP shield retains preexisting generic 18 draw-state only, no new extension. |
| 17 | Native Solo and paired one-v-one have independent actual Q/E/R/F/I utility, no teammate needed. |

## Reproducer and proof
- `native-before.log` 46 physical baseline rows; `native-final.log` 50 exact physical candidate rows (added boss armor/followup stress variants) from `ZE_ASSERT=1 node ze-native.cjs <url>`.
- `existing-final.log` real 60 rank/mode geometry and asset routes, four cinematic states including reduced-motion, and 9 native I stage boundaries; native tool assertion adapted only from exact old R 36 to the new tested floor (strict applied separately in physical tests), all route hit/damage/charge/clipping original assertions retained.
- `exact-pve-i.log`, real keyboard down/up plus original native QTE and three actual PvE damage events, 1000→892.8592.
- `geometry-audio.log`: 24 mirrored inputs, 11 sound outputs, passive synergy and same-size idle.
- `visual-final.log` and `f-cut.png`, `f-cut-empty.png`, `i-cut.png`, `q-bolt.png`, `e-rolling.png`, `r-retreat.png`, `heavy.png` / `heavy-left.png`; `ZE_VIS_ASSERT=1 node ze-visual.cjs <url> <proof-folder>`. Fully charged F draws braid and layer, empty F draws genuine forks; both leave arena unchanged outside local clip. I has one painted actor.
- Loopback launch `node serve-ze.cjs D:/Documents/smog-wave10-zeus-17 <proof-folder> ze-room.cjs <proof-folder>`. Ports 53976/53977, alternate 53978/53979. No release.


Actual exact room observed matching HP snapshots Q640/640, E640.3/640.3, R640/640, F637/637 and I615/615. Q/E each generated one charge despite tested setup several bolts. R−88 and 90 ticks were observed on authority; F/I respectively cue IDs 1 and 2, battle clock unchanged over sampled pause and resumed naturally. Zero page errors. Some F snapshot captured before all its delayed hits; the separate native fixture confirms full 20 cap without mislabeling this intermediate sample.
