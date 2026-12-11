# Darwin wave 3 candidate

Exact baseline: 88d27488589bd1fe4ecdcf5313cfe6dcf613fe68. This branch does not change Darwin attack timing, position, damage, element mapping, cooldown, shield, heal, energy, collision or PvP/PvE rules. No production promotion. Cumulative test results below reflect the exact candidate.

## Real values and defensive role

- In a no-ally controlled browser match, Q genuinely moved and healed on landing, E damaged via homing finches and healed actual damage, R protected the caster, F damaged and shielded or executed, and I evolved Darwin and dealt a range-limited hit. Owner and guest casts also reached both local clients.
- Native R rank I restored 3.12 HP PvP and 7.8 HP PvE against the tested baseline, fully prevented matching elemental damage and physical damage when physical was selected, did not block a mismatched element, and transitioned back with the authored timer. Baseline passive repeated same-element test consumed 6 to 3.6 HP PvP, 9.5 to 5.7 HP PvE, reaching five +8% resistance stacks and no cross-element leakage. Existing Chinese mode labels remain.
- F required 50 EN and 49 was refused. Measured rank-I PvP damage 5.10048 plus 18 HP shield: one 6 HP test hit consumed 6 shield and zero health; an existing 25 HP shield remained untouched by casting. Authoritative CD 624 simulation frames in the case. PvE normal damage 11.04; properly executed a weaker ordinary enemy and restored 2.62392 HP observed, including normal recovery/amplifier factors. No increase used to justify this utility.
- I fixture placed a foe within the opening footprint and then moved its staged position outside: returned to the opening coordinate and hit for 21.43902 PvP. An initially outside foe moved inward after I opened and took zero. Tested PvE I measured 23.92 just inside; just outside took zero; no PvP freeze was introduced there.
- No foe-targeted dedicated control skill identified. Q movement, R defense, E/F damage and I impact are not dedicated long crowd control; F accepted-body PvP opponent hold is not counted. F and ordinary-target I wrote no root or dedicated hard-stun flags. I has the original **boss/miniboss-only damage stagger** at 80 frames; a boss-flagged native case observed 79 after the hit tick. Retained boss-specific resistance/timing and no change using the general minimum.
- F's previously authored whole-foe target scope was retained. The new localized PvP description explicitly includes the existing 18 HP personal shield, 4-second lifetime, and priority of stronger existing shields.

## Art, timing, and audio

Four isolated transparent normal/heavy anticipation and contact poses were drawn against the approved in-repo Darwin reference. They preserve the original face, brown clothing, stance scale, lens staff and feet; grounded L1–L3/H/HC route no longer falls through to generic carry/hop frames during the action. Evolved form retains its original distinct cloak pose, and existing aerial routes retain their frames. Q/E birds and common Darwin feathers now draw authored transparent finch flight frames and painted feathers, not code silhouettes. Fossil shards draw from the existing texture. Role-independent hit rules are untouched. Four combat captures reviewed at native renderer output; actual Canvas tests saw all four finch/feather images. Code still drives motion, tint, windowing, overlay and functional target indicators.

Actual keyboard L1–L3 and H tests in PvP/PvE resolved damage and distinct normal/heavy images. In the single-light PvP contacts: unguarded 2.1252 HP lost, block 0.63756 HP lost, barrier 2.1252 absorbed with zero HP loss, whiff zero. Actual browser WebAudio produced independent F/I, flock and six staff-path signals. Guard, shield, clean hit and whiff each used the correct cue; two browser linked F/I separate clips each used one cue and resuming did not relock their cinematics.

| # | Candidate verified and not claimed |
|---|---|
| 1 | Real native and local linked five slots; no universal human use claim. |
| 2 | F and I independent local PvP films/sounds, freeze during the clips; F native accepted-body hold and PvE absence; I opening range/anchor fixture. |
| 3 | Actual approved base reference used, four new integrated actor poses, finches and feathers are textures; broader visual sign-off pending. |
| 4 | Existing collision/body anchor untouched; four snapshots read cleanly against a second original character. No roster-wide model measurement. |
| 5 | Q landing route and E acquisition contact passed; I opening range inside/outside and no re-acquisition. No exhaustive XYZ angles or hit-rate claim. |
| 6 | L1/L2/L3 and H in both modes; evolved and aerial keep their original poses. HC shares the heavy route but not separately exercised. |
| 7 | Resistance stack maximum and element isolation measured in both modes. |
| 8 | Native E heal-on-hit, R counters matched/punishes mismatched and evolved gain tested individually; whole-match conversion/human counterplay pending. |
| 9 | F real gate, spend, payout/CD, stronger shield and no-ally utility established. No whole-roster retuning. |
| 10 | Runtime named Q/E/R/F/I release poses, I evolved state and normal/heavy sequence checked. |
| 11 | F warning uses actual live opponents, I opening anchor boundary proved; exhaustive per-facing/XYZ metrics pending. |
| 12 | Candidate Canvas/captures show the body and target readable; real dense networked 2v2 remains untested. |
| 13 | Tested mechanics establish a defensive self-sustain role with matched-element counter; competitive matchup comparison unverified. |
| 14 | Native contact routing and measurable WebAudio for both films, bird launch and all six staff paths. |
| 15 | Human/device/networked physical testing not done. |
| 16 | No new 90f CC due to no dedicated ordinary slot; measured no false dedicated F/I markers and documented 80f boss-only impact stagger above. |
| 17 | No-ally native checks completed across five skills in both modes. |

Reproduce on the local candidate with `node tools/darwin-basic-wave3.cjs`, `node tools/darwin-value-wave3.cjs` and `node tools/darwin-redesign.js http://127.0.0.1:52640/`. Set DR_NET=1 and DR_RELAY to the isolated relay origin (trailing slash required) for the linked test; DR_AUDIO=1 for WebAudio; DR_SHOTS or DARWIN_BASIC_SHOTS to a local evidence directory. No public endpoints were used.
