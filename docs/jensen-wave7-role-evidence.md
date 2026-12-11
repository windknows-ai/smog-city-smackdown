# Jensen Huang Wave 7 local engineering acceptance

Exact cumulative base: 3411de385207c0f41cfb2b49d3b9961ac72939d2. Runtime 61969bdf76de5a5a10cbe876f01bbd8685b7eef9 then 811623fbf4acc0fec081bdd52f98ad1d9e2c24ed. Ray Tracing's existing PvP rule limits it to one arrival per opponent. FFA native source used to clear this per-target set after hitting three different opponents, producing five accepted hits against three; only PvP stops resetting the visited set. Duel, 2v2 and PvE retain their previously measured outcomes. Added a short Jensen-only confirmed packet audio with 4-frame grouping of one burst; no art/hitbox, damage, kit rule, network format or stage changes.

| Gate | Exact local evidence |
|---|---|
| 1. Full kit | Native Q roll and next-basic crit, E broad and Down compact, R self cooling, F ray traces six steps through opponents/walls, I fixed rack. Live Room/WebRTC 1v1 all five. |
| 2. F/I | Two distinct clips with eight unique composited stages; F local pixels do not spill, I full stage artwork. Linked held frames and HP frozen while each cue progresses, actual thaw. Native PvE no shared cue. |
| 3. Visual media | Original character portrait, Sprite, authored pose-roll/array/cool/trace/rack and effect card, coolant, crystal, racks/packets are unchanged. |
| 4. Model | Existing role sprite and authored ratios/pivots, native Q/E/R/F/I actual bitmap draws at right frame. Shadow, roll rise body and world footholds retained. |
| 5. Gameplay range | PvP Q native sweep same depth +/-36, 20-height ceiling; PvE Q displacement only. GPU compact actual separate spacing, Tier III pierces. F live chosen geometry, both directions and exact documented per-target repeat guard; I late entry, exit and protected pulse witnessed. |
| 6. Basic and heavy | Both rule sets use original character sprite walk/body/hit frames. Real J chain first damaged frames 5/13/23; Heavy first damaged +9. No standard A4 remote projectile added. |
| 7. Passive | Native clean E with one opponent reaches source-local count three and owned damage cap; full guard/absorption do not seed unblocked hit stacking. PvE still counts distinct foe per cast, unlike PvP; no teammate needed. Activity of Q critical is independently visible on next actual J. |
| 8. Interaction | Q→actual J consumes guaranteed crit, damage exactly doubles native J in the matched one-target fixture; R consumes time not a new shield and runs cooldown faster; staged E compactness differs with the actual held direction. |
| 9. Values | I 18 cases: fixed jobs 20/50/80/110/140, PvP cap and neutral preview 35, actual neutral 35 on all five, effective stop/recovery/CD unchanged. PvP FFA former 19.845/19.845/9.45 now 9.45 each. Its separate 16-case 1v1/2v2/PvE F+E A/B is identical. |
| 10. Poses | Correctly prewarmed lazily loaded Sprite before draw witness; sampled F at frame +3 before its shortened recovery. The stock visual test previously falsely read no poses. Actual art loaded and drawn for all five. |
| 11. Visual extent | Q preserves actual sweep trace, E shows compact/fan routing, F ray endpoints follow accepted same runtime waypoints, no affected outside opponent in the checked F/whiff cases. Rack stage and five exact physical route/impact samples are unchanged; no new fake range polygon. |
| 12. Draw order | Tested rack drawn in front of actor, separate F local curtains and full I film, persistent painted GPU cards distinct from impact and dispatch feedback. |
| 13. Identity | Accelerated GPU lanes, per-cast queue, liquid cooling and live rack dispatches have distinct tactics rather than Tesla-style coil/cage. |
| 14. Contact/audio | 58 role-local baseline/candidate cases identical excluding new sound outputs; 16 accepted case sets emit timed cue; guard chip, full shield, misses and normal E/Q dodge silent. Existing in-range F legitimately ignores dodge and plays only after accepted damage. Actual WebAudio measured .01507 peak / .00435 tail. |
| 15. Human/device | Excluded, not passed; real mobile and WAN not claimed. |
| 16. Dedicated CC | No authored control or immobilization: Q/E/F/I use only incidental short recoil; R affects the caster; generic presentation freeze not counted. No new control invented. |
| 17. No ally | 28 actual input profiles compare with/without active team fixture for Q/E/R/F/I/A/H, both modes; identical player/enemy outputs and ally HP50/shield0 unchanged. Real 1v1 independent five slots. |

Eight focused original I cases preserve open-time filter; initial in-range target returns to exact snap position for first dispatch and releases at +61, later dispatches can be escaped. Late PvP entrant takes 0; late ordinary PvE entrant remains eligible and takes subsequent jobs. No Vercel traffic or deployment.

Evidence: exact local outputs D:/Documents/jensen-wave7-*.json and actual art in D:/Documents/jensen-wave7-shots. Baseline/target 53895/53893; linked target 53894 passes existing relay through localhost 53767. Run tools/jensen-redesign.js under QA loopback guard and JH_NET=1; use --expect-35 and --expect-contact for the full linked and packet test.

Exact integrated 655e54a mirror localhost 53909: five linked slots and neutral 35 passed again after audio. Q, E and F accepted contact each played exactly once on both clients even after another 180 ms of snapshots. Real guest E overlapping a fully absorbing barrier reduced barrier while both peers kept defender HP650; no clean contact click on either client after 22 further simulation frames. Final log D:/Documents/jensen-wave7-integrated-linked.log. Positive role-only mirror also passed (jensen-wave7-linked-final.log).
