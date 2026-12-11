# Pony Ma Wave 2, isolated from 59b1feed

Fixed proved defects:
- Firewall immediately nudges entrants to precisely its outer edge. The old wall-age modulo tick often missed their sole contact and did no damage at all. Each opponent now takes the same 3 base damage on first eligible contact, with a 20-tick per-target recontact gate; original push, rectangle, modes, wall lifespan, monster projectile filter, and cap remain. Visual/audio impact is synchronized to actual HP/shield damage and does not play for suppressed repeats.
- PvP F clean grounded hit roots for 90 ticks, not 20. Ordinary Solo monster pin now also lasts 90 ticks; boss resistance remains 18. Guard prevented the root; in air the original damage can land but root does not. No damage/cinematic adjustments.
- PvP I existing 90-tick actual stun uses existing durable dedicated timestamp; an ordinary hit cannot release it early. The target lock/cinematic, 3-s deferred damage formula, and Solo mechanics are unchanged. Bilingual PvP skill descriptions distinguish root, 42-tick opening and separate fighting/reply intervals.

Reproduce on localhost with Chrome:
1. `py -m http.server 53317 --bind 127.0.0.1` at worktree root.
2. Set `NODE_PATH=D:/Documents/smog-claude-tools/node_modules`.
3. `node tools/ponyma-wave2-native.cjs http://127.0.0.1:53317/ native.json`
4. `node tools/ponyma-ult-opening-lock.js http://127.0.0.1:53317/`

Criteria and evidence (not all are complete):
1. Five distinct action routes in real Classic Solo and PvP training with physical keys. Q placement and recall, E dispatch/energy, R first-contact push/damage, F delayed root, I delayed accumulation.
2. I nine native opening cases including exact horizontal edge, late entry/exit, air, protection and Solo (no PvP opening). F/I authored Canvas/cue verified locally; linked same-candidate not run.
3. Existing painted actor and prop atlas cells intercepted from real Canvas in both modes. Existing floor guides remain functional drawings. No new artwork generated; no aesthetic signoff.
4. 113–123px authored cast targets source-reviewed; exact cross-roster comparison not done.
5. X auto-range and wall X/Y edges sampled. Airborne F damages but does not root; R height observed. Full moving facing/width matrix not done.
6. Native J hurt during I tested, but full dedicated basic art review pending.
7. Passive mark created by actual skill hit; contact rendering observed. Full stack, reset and two-contact PvE E priority not rerun.
8. Native I into J worked while I stun persisted; all basic chains/counters not retested.
9. Basic damage/energy and F/I spend observed in native trace; other skill CD and upper tiers not comprehensively retested.
10. Existing authored actor cells 0/1, 2/3, 4/5, 6/7, 8/9 observed alongside native cast and impact frames. Recovery transition measured, not visually signed off frame-by-frame.
11. Actual R strict X<40 / Y<90 boundary and matching field guide; other all-mode visual boundaries incomplete.
12. Canvas proprietary props and actor cells observed. No full overlapping-fighters visual signoff.
13. Role identity supported by no-team recall, contact marking, wall and delayed reply; no live matchup comparator.
14. Distinct real sound invocation per action and receipt (two or more each), with guard and whiff sampled for F. Human audio perception not tested.
15. Not tested (human/physical device).
16. F 90 PvP / 90 ordinary Solo (18 Solo boss), no root through guard/air; I actual 90 in PvP with ordinary physical J during stun and verified hurt then idle at expiry. Separate PvE I duration and no PvP opening measured.
17. All five provided practical value with no teammate (both physical inputs, Solo/PvP training fixtures).

## Follow-up: basic artwork, paired relay, passive/combos

- #2: same loopback package, independent Chrome contexts with real WebRTC plus relay Room handler, all five physical guest inputs; both decoded / drew authored cells. F and I each held the host frame during the same guest cue ID, then their actual hit settled to matching HP. Guest root and stun status bits agreed, host sampled 90 frames in each. External requests were blocked. No public WAN/process-restart claim.
- #4: alpha threshold 128, nine roles at the actual common 122 px idle draw height: Pony 69.77x122.00, Jobs 73.20x122.00, Gates 76.63x122.00, MrBeast 84.64x122.00, Carney 85.40x122.00, Musk 86.92x122.00, Turing 94.17x122.00, Ranger 94.93x121.62, Jack 96.84x122.00. All bottom anchors 0 px in source. Pony existing cast cells have body+prop alpha bounds 65.32–117.24 px wide, 96.91–117.77 px tall and 2.09–2.62 px of clear floor padding. Height changes are due to existing crouch/stance; no scale changes to idle/walk. Source/art alpha evidence in alpha-footprints.txt.
- #6: original PNG-generated completely grounded left jab, raising diagonal sweep and low two-handed heavy contact cells, cropped to individual WebP (48–51 KB). True alpha at four edges; same suit / penguin staff as reference. Native existing _w wind-up, original _h straight-reaching L3 and native airborne continuation preserved. New ground artwork prewarms only when Pony's class is applied. No mechanics/damage/timing changes; staged fixture proves all new art rendered on live Canvas rather than just file loading.
- #7: physical J direct HP damage changes Solo 3.71→3.92 and PvP 2.544→2.688 when gaining an extra occupant within range; exact damage multiplier ladder from 100% to cap 136%. Real Solo R marks its target; native E packet order marked/other/marked. F/I and all game lines still operate without ally.
- #8: J→J→J impacts at frames 5/13/23 in both modes and visibly separate portraits; tap K vs hold K landed respectively 6.678/14.84 Solo and 4.5792/10.176 PvP. PvP I→J follow-up hits during dedicated stun without shortening it. Guard/air prevent F root.
- #9–14: rank-I measured in named fixture. E 3 deliveries frames 26,32,38 (PvP final capped, total 8); R first true contact at frame 9 (1.5264 PvP / 2.226 Solo); F at frame 68 (7.1232 PvP / 7.42 Solo); I payout frame 222 (21.26784 PvP / 14.84 Solo). Actual remaining cooldown/energy per scenario recorded in native.json, including exact cast states, inside/outside scope, and per-ability painted actor cells plus effects and authorized sounds. Open: upper-tier cadence/rank transitions, full moving 2.5D/X-Y-Z matrix, overlapping fighter visual review/subjective layered readability, linked 2v2 and contrasted real matches. #15 human device untested.

Linked rerun commands after launching loopback static server as above (PowerShell):
    $env:PORT=53318; node tools/cdn-local-relay.cjs
    node tools/ponyma-wave2-linked.cjs http://127.0.0.1:53317/ http://127.0.0.1:53318 linked.json
