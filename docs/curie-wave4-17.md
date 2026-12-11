# Marie Curie Wave 4 acceptance evidence

Exact prior cumulative base: daf8c47b73216b362f32d16049e5438a062509ad, clean wave4-curie-17. No publication or Claude-owned changes.

## Changes and proof
- **Radiation expiry**: real J inflicted one stack, then after 320 fully invulnerable active ticks the prior implementation still had 1 stack and all 300 ticks left. Role-only correction keeps advancing the existing 30-tick status clock through protected windows without charging any damage through protection. It clears expired stack attribution and shows applied HP loss instead of displaying phantom ticks at the cap or 1-HP floor. Fixed repeat: HP 796.7 unchanged, 0 stacks/0 timer. Normal Q still exhausts the exact skill cap of 10, passive still floors at exactly 1 HP, normal five-stack limits and PvE damage transfer rules did not change.
- **Basic action art**: new hand-painted staff jab, diagonal sweep, and crouched heavy contacted physically in both modes, over exact original approved Curie character/weapon references; existing straight thrust remains J3. New WebP crop alpha clear on all edges, per-pose proportions and foot anchors, no alternate image or duplicate generic body during painted contact. Original melee damage/frame rules unchanged, fourth light exactly one flask projectile, tap K none, charged K one.
- **Old opening fixture**: combined nine-row Curie I trace exactly identical (including 29.4 phase-aligned PvP full trace, protected target 0, and 49 Solo). Old assertion 21.48 was red against the exact untouched base before any change. Updated test-only expected 29.4 from measured base instead of changing any I mechanic.

## Criteria
1. Native physical Q hop/decoy damage, E thrown lingering pool, R self-cleanse/armor with AOE stacks, F stack spender, and I acquisition + charge/detonation. Each offers concrete value when alone.
2. Local real two-client room via loopback WS relay and WebRTC; all five native guest casts, exact shared F/I cut-in IDs and frozen host frame, matching HP at settlement and painted roles both clients. Opening suite nine actual cases (including exact X/depth boundaries, protected or late target and Solo no PvP cut-in). No hosted WAN run.
3. Direct original-coat costume, distinctive brass vial staff, right-facing painted action art; actual same-package character and dedicated prop canvases. Decorative meter/footprints are still UI/functional guides, not alternative art subjects.
4. Same-roster alpha threshold 128 comparison: Curie idle 81.59x122.00 at actual 122px draw height and 0px floor padding; eight other old peers ranged 69.77–97.75x117.45–122.00 (measured source and declared common draw scale). Three newly painted contact body+staff bounds 112.59x118.44, 107.37x123.81, and 130.21x93.79 respectively; clear baseline ~1.1px. Staff/high pose and crouch deliberately differ.
5. Real native Q placement + decoy at origin, E depth +/- radius miss and 65px air miss, separate I exact X/depth/max/min/protection cases. No full per-tier moving XYZ grid.
6. Actual J1/J2 dedicated authored frames, J3 old distinct thrust, heavy separate crouched frame, and ordinary/charge projectile counts. Dev fixture observes new assets on world Canvas, not simply decoded browser files.
7. Passive 1→5 stack progression sampled from native attacks and pool pulses, positive applied HP ticks, clean protected expiry, exact 1 HP stop, and original source cap 10. Same-role concurrent PvP mixed-source stack mechanics retained and not rebalanced.
8. Native J1–J4 chain, tap/charge K, and physical E→F. Four stacks before detonation: PvP 19.8 vs 3.96 unmarked, Solo 33.99 vs 6.6 unmarked; stack spent at actual damage frame. Supplied own role timing/charge allocation, no allies.
9. Actual rank-I Q movement 150 units and damage 5.28/8.8 PvP/Solo + capped/normal DoT; E first impact frame 61, then 30-tick cadence; R damage halving PvP 6→3 and Solo 10.5→5.25; F direct sample PvP 15.84/Solo 26.4 at four preseeded stacks; I the expected 100 energy PvP, first contact +29 and ~18 frames residual actor recovery. Native output records CD/cost/contacts/caps per mode; upper tier dynamics not rerun here.
10. Native rendered all 10 character preparation/release cells plus actual distinct skill props, recorded accepted/active/return states and hits by engine tick. E pool boundaries/no-high-air tested physically. Human animation timing review separate.
11. E actionable footprint bounded by visible pool and altitude; I engaged target bands vs decorated lab wave separate. Rank-I strict mismatch search incomplete for all move/height combinations.
12. Paired actual props painted by both peers; radius/marker, actual damage confirmation, and F/I stage states examined. Crowded 2v2 subjective layering not reviewed.
13. Distinct area attrition + detonation role, PVP R preserves half damage against each sampled incoming, her ranged finisher never overwrites staff melee. Human live match comparison beyond fixture untested.
14. Recorded applied per-slot sounds: blink/decoy, throw/glass, apron/actual deflection, stack expenditure and award/release. No human audio perception claim.
15. Human-device gameplay not tested.
16. Role has no dedicated hard control; Q/F ordinary flinch, E periodic flinch and I opening cinematic lock are not reclassified. The native fixture confirmed no new pin/hard stun. Existing monster armor untouched.
17. All five no-teammate PvP and actual Classic Solo native cases had meaningful self utility and enemy damage. R confirmed also when tested with incoming hit.

## Reproduction
Local worktree, no public host. Start static `py -m http.server 53347 --bind 127.0.0.1`. Relay separate process `$env:PORT=53348; node tools/cdn-local-relay.cjs`. Set NODE_PATH for installed puppeteer-core and ws.
- `node tools/curie-wave4-native.cjs http://127.0.0.1:53347/ native.json`
- `node tools/curie-wave4-linked.cjs http://127.0.0.1:53347/ http://127.0.0.1:53348 linked.json`
- `node tools/curie-ult-lock.js http://127.0.0.1:53347/`
