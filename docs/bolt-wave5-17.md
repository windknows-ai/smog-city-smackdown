# Bolt Wave 5 role evidence

Exact cumulative base 9c5b122808d384139df4f4b5aaf925c38347c615. Worktree wave5-bolt-17. All tests localhost; nothing deployed.

## Corrected issues
- **Relay Baton level III Solo:** advertised dedicated daze now 90 native frames (1.5 s), was 60. Native E hits ordinary monster at frame 12, a real ordinary attack is applied before expiry, target stays hurt right through frame 101 and can move at exact frame 102. Real armored Landfill Golem takes damage but no forced stun. PvP skills are always rank I; their ordinary 20-raw flinch remains unchanged, not counted as hard control. Bilingual progression text matches new rank-III value.
- **To Di World Solo counter attribution:** before, actual projectile attacker was discarded by generic hit call and Bolt countered the nearest unrelated fighter. Controlled native moving enemy projectile hit (originating 98px away, decoy 32px away) before fix: Bolt loss 0, true attacker 0, decoy 7. After: Bolt 0, true attacker 7, decoy 0. No counter-range/dodge/damage/targeting rules changed for other roles or hazards.
- **Basic action readability:** three independent original painted transparent contacts (palm tap, upward baton sweep, lowered heavy lunge) made from actual approved Bolt reference assets; keeps existing straight baton thrust as J3. Same native input, timing, damage, and no new projectiles. Only Bolt prewarms the three assets; no non-Bolt runtime change.

## Gate ledger
1. Physical Q tap/hold travel, E projectile/handoff, R counter, F route and heavy endpoint, I two-pass race verified without teammates via native Solo and PvP.
2. True local two-peer guest native skills with separate isolated browser contexts and relay + real WebRTC; both Canvas renders draw authored assets, F/I cue IDs and held authoritative frame agree, matching HP after first contact. No external host.
3. Existing authoritative painted racing actor, baton/pedals/rubber/finish fabric; new approved-style playing shapes. Track rails and geometry indicators remain deliberate functional visual guides.
4. Common 122px renderer: Bolt idle 72.44x122.00 with 0px floor clearance; 8 other peers measured within 69.77–97.75x117.45–122.00. New action art actual drawn alpha: 75.85x118.88, 103.75x120.86, 142.14x96.88, all ~1.06px trimmed floor padding and no touching source borders. Crouch and stance widths not stretched.
5. Real bilateral physical E; depth 42 misses/no teleport, both mirrored hits transfer. F endpoint test separates lane and ellipse: target dy64 beyond sprint band hit at delayed endpoint, dy91 clean miss both modes. Existing 40 I routes at four positions and moving/dashing/protected paths; not exhaustive all skills/tier/height spatial matrix.
6. Actual world Canvas for J1 and J2 new distinct planted art, J3 native distinct thrust and K new lower posture. Airborne art unchanged by design and not fully rechecked.
7. Native double-tap D builds exactly spd120/+30% in either mode then brakes to60 after 20 ticks; top-speed verified Solo collision (3.5 applied HP at mode modifiers) but no running touch damage in PvP. Native held-forward 29-frame Q links to sprint, tap does not.
8. Real J1/J2/J3 frames5/13/23; PvP losses 3/3.6/6.6, Solo3.5/4.242/7.854; tap/held K PvP5.4/12, Solo6.3/14. Native E/R positional utility and working Solo/PvP defense-to-counter; no added L4/projectile or animation contact change.
9. Rank-I real timer/HP snapshots and CD/cost in native JSON; PvP I spend120 (tier-I role price), first return witness 15.204+12.9234; energy/post-cast CD tracked. Dedicated E Solo rankIII measured; full upper-tier energy and native QTE matrix not rerun.
10. Actual original named track/body images and firing stages present; F lead-in/dip and separate finish impact, I two legs before recovery. User historical second leg fixed behavior preserved, no protocol exception.
11. F outward line and endpoint ellipse actual witnesses; E guarded/height dynamic full visual lattice not reviewed.
12. Both actual peers painted skill-specific world props. Rank-I F/I distinct draw hierarchy and boundary guides tested through role fixture; crowded 2v2 readability and mixed device camera not signed off.
13. Physical directional sprint, grounded commitment, baton handoff, source-true counter and lane capstones establish role differentiation; contrasted human matchup not run.
14. Actual skill cues: starting blocks, throw and handover, pose and slip, run and tape, and separate authentic F/I timed UI audio path. No claim on real-person audio/device loudness.
15. Human/device play untested.
16. Only explicit rank III Solo E is dedicated; actual 90 with boss differential and persistence through follow-up. PvP no native rankIII. I first-leg ordinary flinch/acquisition hold do not count as dedicated.
17. Native all five useful with only the caster and an opponent, verified in Solo and two-player room.

## I second segment / wake protection
Exact prior build already passes 40-route baseline and candidate repeated it. PvP stationary and dash in lane both actual hits, first grounded target hurts rather than self-induced knockdown; return may launch the target. Four stationary X samples 220/340/480/740 and x40↔920 both complete legs. Targets outside the lane, knocked down, or truly invulnerable at opening get 0. Separate actual keyboard I fixtures applied new target protection and get-up state after the first pass but before the return; second hit correctly remained suppressed, HP stayed 784.796. No I implementation changed.

## Commands
Set NODE_PATH for installed puppeteer-core and ws. Candidate root static `py -m http.server 53357 --bind 127.0.0.1`; separate loopback relay `$env:PORT=53358; node tools/cdn-local-relay.cjs`.
- `node tools/bolt-wave5-native.cjs http://127.0.0.1:53357/ native.json`
- `node tools/bolt-wave5-linked.cjs http://127.0.0.1:53357/ http://127.0.0.1:53358 linked.json`
- `node tools/bolt-multihit.js http://127.0.0.1:53357/ ult-40.json --expect-anchor`
