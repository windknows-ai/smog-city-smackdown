# Luffy — Wave 11 role verification

Private-only base `c1f652c01812596145353a9b9d63d05d2bcbe353` (formal lineage retains Old51). No deployment or changes to the bridge, shared combat/network logic, lobby/Solo campaign, other roles, or the existing accepted character designs.

## Verified corrections
- Existing native contacts L1/L2/L3 and H/HC all selected the same straight-punch image. Retain that asset for L1; authored hook, rising knee, and planted long-arm heavy for L2, L3 and heavy respectively. Feet and stature stay tightly anchored, without altering melee/cast ranges.
- F before detonation showed 44×29 half-ranges although the actual attack uses 61×36. The initial anchor now broadcasts the same 61×36 as the strike. F pull uses visual travel rather than drawing a duplicate stomp. Uses the existing rubber limb painting during its existing local F cue.
- Registered role-only sounds for Q/E/R/F startup, bounce/impact stages, and terminal I. Same native I choreography and scoped opening rule: activation buys 12 shield, two free aimed travel steps, then final in-range position lock/single punch. No cinematic gameplay timing added. The private terminal I stage retains its real body and punch art, distinct from the F cue.

## Verification
1. **Five complete.** Physical Q movement plus intersect contact, E documented one-use recoil reach, R own shield plus nearby hit, F payout in place or travel, I shielded form/two bounces/finish. Native Classic Solo and PvP training all activate without ally.
2. **True linked local.** Independent host and guest/loopback relay/WebRTC, guest native Q/E/R/F/I keys, authoritative HP both sides: neutral 5.6/7/2.8/12.6/23.8. Same host F cue and separately paired I scoped opening frame; in-range foe stationary when its keyboard tries to move/attack, both draw distinct final punch. No global I freeze here by existing private design. No WAN/device network claim.
3. **Authored art.** Role original retained; three reference-matched original transparent contact images; existing arm, leg, rebound, shield, punch, and title paint. Functional target guide remains a guide, not a replacement for the painted subject.
4. **Scale/anchor.** 320px frame packing, inside alpha boundaries near y316; same runtime standing scale and no viewport squashing. Hook effective height ~108px crouch; knee ~118px; heavy ~109px crouch. Existing kit portraits/action art untouched.
5. **Motion/hits.** Actual player movement with Q, F pull versus stationary, I two landings. Ground F centered dy35 hits and dy37 misses in Classic Solo and PvP training. Out of area F/I, late entrant, air and expiry cases sampled; not full-grid coverage.
6. **Basics.** Native L1→L2→L3 and tap/charge H both modes, role artwork selected and verified with Canvas draw tracker; exact before/after damage.
7. **Passive.** Actual incoming projectile HP loss 16→20 in same 480-frame window, back to16 after reset. E recoil observes actual displaced position and consumes its increased reach once.
8. **Interactions.** Real received knockback changes position x300→352.38 and increases E reach132→179.33, hits previously out-of-range target. F second input requires first readied anchor; time-out and guard protections tested. I forms expire/interrupt and do not grant phantom final.
9. **Numbers.** Exact rank-I debit, cooldown, phased hit timing matched; upper Solo Q/E/R/F sampled. No upper I tier inferred (role owns its tier-I multi-tap route).
10. **Animation.** Physical readiness and hits verify each painted skill panel/body; F actual local preparation and F world strike distinct from scoped I; contact restores idle without a new action.
11. **Range.** F both authored pre-guide and impact 61/36, edges above; I uses actual final native snap, loopback visual and incoming directional contact agree.
12. **Readability.** Verified both peer role-painted pose/paint paths and local F; no crowded 2v2/human visual judgment.
13. **Independent utility.** E counter-reach, R personal ward, F positioning, and I form/risk require no ally; stage outcomes distinguish cancel, expiry, miss, and damage.
14. **Audio.** Native cue and registered route checks for all five; actual phase keys reel/rebound/inflate/anchor/stamp/form/bounce/finish. Scoped I terminal hook fires once per accepted cue when audio is enabled; no speaker/device hearing sign-off.
15. **Human/device not tested.**
16. **No applicable dedicated hard control.** Counted neither normal hits/knockback nor I's approved in-range native opening as generic 90-frame root/stun. No global control or boss changes. Real airborne target, normal and boss fixtures run.
17. **Solo/FFA usable.** No spell or follow-up depends on an ally. Ally fire rules unaffected.

Run localhost static `py -m http.server 53984 --bind 127.0.0.1`, shared relay 53767, and local Node dependencies:
- `node tools/luffy-wave11-native.cjs http://127.0.0.1:53984/?newKits=private-eighteen-release native.json`
- `node tools/luffy-wave11-conditions.cjs`
- `node tools/luffy-wave11-linked.cjs`
- `$env:NW_LUFFY_URL='http://127.0.0.1:53984/?newKits=private-eighteen-release'; node tools/nw-luffy-pve.js`
