# Naruto Wave 10 — isolated verification

Base `95e79fdfc0971e6fd39df26c4f8e94903d90de90`. No lobby, campaign, shared timing, network protocol or production change.

## Corrected
- R dedicated root previously lasted 20 simulation frames in PvP and 36 in Solo. F dedicated root lasted 36 in Solo and the ordinary DPS utility filter silently skipped it entirely in PvP, despite its actual authored description. Both now root ordinary grounded clean-hit targets for 90 simulation frames; armored Landfill Golem remains capped at 18. F bypasses only the pin restriction for the Naruto beam attack's dedicated pin; native damage-only rules for all other effects and classes remain intact. Guard, immunity, airborne resistance and delayed escape retain their paths; no duration refresh when still rooted. Specific English and Chinese text now shows 1.5 s.
- Previous ordinary contacts lacked distinct native-rendered body strikes. Added Naruto-specific true-alpha jab, low palm sweep, and heavy two-hand push at ground contact. L3 uses the existing lifted-knee illustration, now selected at contact as intended. No changes to base ground combos or timing; isolated normal posture preserved.
- Compared 60 exact prior/candidate cases: unchanged impact tick, damage, target reaction, F detonation trigger across all 60; nine positive R/F trials change only pin duration, matching newly visible dedicated utility. No changes to Q/E/I action rules.

## 17-point evidence
| # | Local verification |
| - | - |
| 1 | Real keyboard Classic Solo and PvP training armed Q clone and follow-up, E dash+sphere, R retreat + decoy, F disc + delayed burst, I dash + den. All have value with no player ally. |
| 2 | Real localhost room, two browser contexts and native guest Q/E/R/F/I. Both render role paintings and share authoritative rounded HP. F and I use distinct common cue IDs and held simulation frame; original I lock suite remains unchanged. Normal and reduced motion retain 63F / 102I held visual ticks. Clock expectation follows the shipped local disc-only F cue, not the obsolete full-screen clone cut-in. Two peer digital only, no WAN or reconnect claim. |
| 3 | Old-reference style independent true-alpha painted ground bodies; core authored skill assets continue to draw from role. Existing guide/ribbon compositing is supplementary. |
| 4 | 122px normal base: Naruto 117.45 opaque vertical / 2.27 floor margin; Ronaldo and Bolt reach 122. Contact jab 118.19, low sweep 106.37, low heavy 102.56; margins ~1.53 before 1px render offset. Native knee 117.67. |
| 5 | Fixed published Q length/miss, E pinned 147 and outside 224, R both facings and outside100, F delayed escape and cross-depth miss, I inner/outer and whole miss. Actual held S from y420→464.17 enables R on target at y455; W→345 misses. Not a full spatial grid. |
| 6 | Native connected L1/L2/L3/J chain and K tap/hold. Different contact drawings, no projectile added. |
| 7 | Exact passive same instance: first damaging active strike returns 5 energy, subsequent triggered clone follow-up does not reset the 360-frame timer. Block does not pay, Q follow-up expires. |
| 8 | Actual Q into J calls separate second clone strike and consumes readiness; physical J×3 and held/tap K are separate native sequences. Guard/escape verified. |
| 9 | Solo/PvP I tier I. E frame22, R frame30, F frame31, I contacts PvP26/43 and Solo59/76. F cost50; separate poor-energy case rejects49. Native Solo Q/E/R/F tiers II and III on approved routes; upper I QTE not covered. |
| 10 | Native renderer observed real poses and foot-painted bodies; separate 12 asset alpha and size evidence. |
| 11 | In/out on Q/E/R/F/I with space, depth and failed protections above; actual movement toward and away from the depth band, not an all-height/angle sweep. |
| 12 | Mirror role paintings from main client and peer; detailed effects remain optically sampled, not crowded 2v2/device signoff. |
| 13 | Real utility→attack interaction, 90 clean control on substitute/disc, carried projectile and staggered positional counterplay; no new damage or skill cost. |
| 14 | Runtime role cue IDs for all five: clone entry/cut/thread/echo, ball crack, log spring, wind throw/catch/tear, den ready/rake/split; fixture verifies call paths, not speaker playback. |
| 15 | Human/device-only, intentionally not tested. |
| 16 | Actual R/F pin90 both modes, both R/F boss18 and no pin in active immunity/guard or airborne sample. Physical P2 ArrowRight holds x359.55 through frame119 and moves to400.77 after expiry at120. Cinematic and regular hit/launch not counted. |
| 17 | All five are mechanically valid alone both modes, zero ally requirement. |

Reproduce with localhost static `py -m http.server 53974 --bind 127.0.0.1`, relay 53767, NODE_PATH resolving puppeteer-core/ws:
- `node tools/naruto-wave10-native.cjs http://127.0.0.1:53974/ native.json`
- `node tools/naruto-wave10-upper.cjs http://127.0.0.1:53974/ upper.json`
- `node tools/naruto-wave10-linked.cjs http://127.0.0.1:53974/ http://127.0.0.1:53767 linked.json`
- `node tools/naruto-redesign.js http://127.0.0.1:53974/`
- `node tools/naruto-ult-lock.js http://127.0.0.1:53974/`
