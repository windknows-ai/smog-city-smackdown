# Pony Ma Wave 2, isolated from 59b1feed

Fixed proved defects:
- Firewall immediately nudges entrants to precisely its outer edge. The old wall-age modulo tick often missed their sole contact and did no damage at all. Each opponent now takes the same 3 base damage on first eligible contact, with a 20-tick per-target recontact gate; original push, rectangle, modes, wall lifespan, monster projectile filter, and cap remain. Visual/audio impact is synchronized to actual HP/shield damage and does not play for suppressed repeats.
- PvP F clean grounded hit roots for 90 ticks, not 20. Solo monster pin stays 36. Guard prevented the root; in air the original damage can land but root does not. No damage/cinematic adjustments.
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
16. F 90 PvP / 36 Solo, no root through guard/air; I actual 90 in PvP with ordinary physical J during stun and verified hurt then idle at expiry. Separate PvE I duration and no PvP opening measured.
17. All five provided practical value with no teammate (both physical inputs, Solo/PvP training fixtures).
