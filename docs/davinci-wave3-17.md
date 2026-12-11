# Da Vinci Wave 3 acceptance evidence

Base: exact 88d27488589bd1fe4ecdcf5313cfe6dcf613fe68 on branch wave3-davinci-17. Local only.

## Fixed
- **E Wall stun (#16).** A clean grounded PvP bolt near the wall now commits the existing dedicated stun path for 90 simulation frames; the former raw ordinary stun value of 90 was only 45 effective. Guards/air/dodge and normal midlane bolt behavior are unchanged. In Solo, a clean ordinary monster already entered 90-frame stun, but another ordinary hit replaced it with short flinch. The narrow Da Vinci wall timestamp now preserves that initial 90-frame deadline through ordinary hits; it neither cancels normal launch/knockdown nor bypasses boss/armor resistance. Physical E, follow-up hit and exact expiry are recorded; an actual native Landfill Golem took damage without forced stun.
- **R Direction (#1 / #13).** Solo previously blocked rear attacks if the nearest enemy stood in front. Uses the actual incoming direction consistently with PvP. Both real incoming resolver calls recorded, frontal/rear HP losses Solo 0/10 and PvP 0/4.2. Tank cast activation and damaging ram now have independent audible cues; armor clang only on actual defended contact.
- **J Basics (#6 / #8).** Da Vinci-specific planted staff contact poses for J1, J2 and heavy (original approved red coat, gold gear, side profile); original thrust is J3. Asset selection warms only for Da Vinci, no duplicate generic body during custom active frames. J1/J2/J3 previously had neither melee effects nor a projectile. They now use existing native light melee ranges, damage, cancel logic and collision, for Da Vinci only. J4 still fires exactly one gear projectile, tap K one original shot, no added shot on J1–J3. PvP clean combo for all four: 2.73 / 3.276 / 6.006 / 5.28528; Solo 5 / 6.06 / 11.22 / 9.9704. Frontal PvP guard reduced J1; Solo lateral 45 px missed.

## Evidence by criterion
1. Q flight/stone, E traveling bolt, R frontal armor/ram, F moving-origin sequential drawing rings and I committed table impact tested by physical keyboard in real Classic Solo and PvP fixtures.
2. Independent actual host + guest contexts with real localhost WebRTC/relay. All five guest physical casts; both clients draw authored props; shared F/I cue ID and fixed held host frame; gameplay resumes and HP mirrors. Nine I opening boundary/protection/lost-peer cases also use the existing native focused suite. Curl no outside network; no hosted test.
3. Approved native semirealistic existing props and three newly painted full-body alpha contact sprites; no procedural substitutes for hit-body silhouette, retained old footprint/warnings. Both directions selected through native sprite mirroring.
4. Common 122 px stance, measured alpha at threshold 128, 68.24x122 with 0 baseline padding vs original eight roster peers 69.77–97.75 wide by 117.45–122.00 tall. Three painted motions at 112.09x106.29, 121.94x129.29 incl high gear, 141.21x95.69 incl low crouch (bottom clear padding 1.16–1.55 px). Height extension/crouches are authored poses, not image stretching.
5. E lateral depth miss/air/protection/mid-lane vs wall, F vertical variance is existing engine path and matched published nominal footprint, protected I outside/late and committed marks tested. Not full moving XYZ/facing matrix.
6. Native J1/J2 new art, J3 original distinct straight thrust and K heavy verified by actual Canvas in two modes. Exact same shoot geometry for H/J4; dedicated contact art no sprites added for deliberately unchanged airborne attacks.
7. Native 60-frame stage samples: Engineering CD180→90 rather than120; Anatomy increases J1 by exact 25%; Art regenerated 2.6 HP Solo / 2.08 PvP in 60 ticks. End phase resets to baseline multiplier.
8. Both modes physical J1–J4 and K shots; E stun→physical K combo carried projectile damage, separately ordinary follow-up confirmed exact wall deadline. E ends cleanly and J displays no remaining bow; guard watched.
9. Rank-I native trace records absolute frames, energy and cooldowns. PvP damage measured Q 3.9260; E 7; R 8 capped; F 14 across two hits; I 24.5 across five. Borrowed existing R/Q/F/I damage/tuning, no skill balance changes. Higher ranks not fully retested.
10. Existing props, native per-phase states and impact timed sound sampled; E starts and recovers to idle before J without dormant last cast overriding pose.
11. Live E lane ±34 and I warning/impact commitment before dodging. F ellipse guide exactly matches PvP 176x72 footprint; Solo 160 nominal plus monster contact half-width modifier. No all-tier/moving full spatial grid.
12. Actual two peers both draw all nine Da Vinci skill VFX; targeted footprints and front/rear cues verified. Subjective crowded 2v2 layered readability not signed off.
13. Clear mobile inventor/positioning job: near-wall reward, directional shield, flight, and range control without teammates. Competitive contrasted live match beyond fixture not run.
14. Separate timed audible named cues: wing/stone, crossbow/wall, tank release/ram/deflection, compass, table seat/impact. Both modes verified actual signal names including frontal tank deflect and rear no deflection; no human device hearing claim.
15. Real human/client-device acceptance not tested.
16. Wall E 90 PvP and ordinary Solo, nothing on guarded/airborne/midlane PvP; preserved boss armor. I opening stage timing is cinematic placement, not counted as dedicated stun. The other basic skill flinches are not dedicated control.
17. All five skills observed providing real no-teammate utility from own enemy contacts and armor field.

## Reproduction
In candidate root: `py -m http.server 53337 --bind 127.0.0.1`; separate shell `$env:PORT=53338; node tools/cdn-local-relay.cjs`. Set NODE_PATH for installed puppeteer-core and ws.
- `node tools/davinci-wave3-native.cjs http://127.0.0.1:53337/ native.json`
- `node tools/davinci-wave3-linked.cjs http://127.0.0.1:53337/ http://127.0.0.1:53338 linked.json`
- `node tools/davinci-ult-locked-opening.js http://127.0.0.1:53337/`
