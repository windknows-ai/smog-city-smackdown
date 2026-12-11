# Washington Wave 7 role evidence

Base 3411de385207c0f41cfb2b49d3b9961ac72939d2, candidate/wave7-washington-17. Legitimate role change only; no deployment.

## Fixes
- Valley Forge formerly started its late recovery ledger before final shields/cover, so a fully absorbed Solo hit left HP120 but reduced barrier100→91, credited 9 and raised HP to121.755 after expiry. Account now uses only actual HP lost after protection. Measured same full barrier: Solo and PvP HP120→120, paid0, audible frost but no false thaw. Partial shield native Solo lost5 and recovered0.975 (19.5%); native PvP lost0.2 and healed0.0156 (7.8%). Full unshielded, Solo II/III incl rank III 32.5% retained. Armor remains half incoming damage before barrier on the existing damage paths.
- Three original authored clear-alpha ground contact assets, actual approved blue/gold uniforms and saber references: distinct quick wrist slash, raised strike and deep low heavy. The approved original straight thrust remains J3. Real Canvas draws during native contact; no generic extra-painted body, no added projectile/attack damage.
- F main projectile is now a painted 100px alpha effect at unchanged world position; no change in speed/model/collision. Existing painted launch/impact and functional indicators remain. Original F/I and formation stage mechanics unmodified.

## Evidence by permanent criterion
1. Actual Q boat, E wave/focus, R shield-then-refund, F staggered volley and I sustained army in Classic Solo and PvP 1v1, no allies required.
2. True local relay Room + WebRTC and independent Chrome contexts using actual guest keyboard; all five accepted; F/I host frame freezing under common cue ID; HP mirroring and role-specific fields rendered on both. Paired test before last F art-only renderer follow-up; final painted projectile sampled on actual native Canvas. No new I behavior.
3. Original game art backgrounds/actors/armies/effects and matching original components. No synthetic main cannonball or primary basic contact body; intentionally kept procedural functional lane guides/cell cues.
4. Actual canonical height 122, source alpha threshold 128: Washington idle 84.26x122, base width within eight measured peers 69.77–97.75. New stroke alpha bounds 76.57x114.28 /105.02x127.27 /124.30x100.29, total floor padding 1.17–1.55, no clipping. Natural body posture, not scaling hero relative to others.
5. Native exact Q depth49 hits/50 misses, E35 hits/36 misses, F50 hits/84 misses, I target 390 away untouched both; other all heights and moving edge variants not exhaustive.
6. Actual keyboard J1→J2→J3 and tap/held K visibly use separate full-body active art, no ground light projectile.
7. Native same attack normalized with real controller input and phase seeded to preceding contact count: PvP 3.9/3.9/7.8, Solo5.4/5.4/10.8, exact double third; actual chain counted three. No changes to passive.
8. Real native J chain, separate heavy and charge; actual I→E orders apply to current impacted foe after cast recovery, six soldiers plus delayed subsequent pressure sampled from source.
9. Rank I and Solo II/III Q/E/R/F actual spends/timers/HP; native full and partial shield ledgers, original stage uses more than one damage event, recorded both modes (PvP first attacks at frames83/113/159, Solo eleven damage events over longer life). High tier QTE not separately recreated.
10. Native cast/impact/recovery phases; initial F preparation, delayed actual cannonballs, I scout/ranged marches and active contacts. Eight painted battle-column actor sprite variants in runtime assets, dedicated sprite footprint.
11. Real geometry described above, matched slash/boat/volley warning corridors. Fixed armed area/delayed hit path retained. Full moving replay matrix not complete.
12. Wave/forge/boat/summons/volley props observed in exact local peer snapshots; stage readability no subjective crowded human 2v2 acceptance.
13. Honest Strike cadence with sustained command/squad and a real self-tank damage exchange rather than another single-hit caster. No social or human ranked comparison.
14. Native sfx cues keel, blade, frost/thaw on actual eligible loss, volley and separate squad command/guard/support; no physical speaker/loudness claim.
15. Human device not tested.
16. Kit has no dedicated role hard control: Q/F upper-rank knockdown, ordinary tiny flinch and I formal opening capture were not changed or counted toward 90. Existing scenery/boss rules intact.
17. Own six summoned units don't depend on teammate; all Q/E/R/F/I meaningful alone in native Solo/PvP. E marks actual foe and R independently shields own HP.

## Reproduction
From worktree `py -m http.server 53898 --bind 127.0.0.1`. Relay `$env:PORT=53899; node tools/cdn-local-relay.cjs`. Set NODE_PATH for puppeteer-core and ws.
- `node tools/washington-wave7-native.cjs http://127.0.0.1:53898/ native.json`
- `node tools/washington-wave7-linked.cjs http://127.0.0.1:53898/ http://127.0.0.1:53899 linked.json`
