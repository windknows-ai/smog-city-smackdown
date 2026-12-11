# Van Gogh Wave 6, verified native and linked

Exact cumulative base ef4cd7694f5f348184b5fc3008aece58b19980a5, candidate/wave6-vangogh-17, localhost only.

## Corrections
- **Starry Night R at Solo rank III** had an ordinary 36-frame root and checked entry only every 30 frames. Real short crossing at aura age 12 was missed on baseline. It now roots eligible ordinary foes for exactly 90 active frames on first entry, once per target per cast, and keeps original 18-frame boss resistance and standard air/down protections. Healing still uses its original 30-frame pulse. Native test captured ordinary 90 / actual armored Landfill Golem 18, voluntary enemy pursuit held immobile to exact expiry, pursuit resumes afterward, and re-entry does not root twice. PvP rank I and lower Solo ranks unmodified; no false hard-control claim for pull/flinch/cinematic. Matching bilingual progression text and impact-only root cue.
- **Ground contacts:** three separated, locally prewarmed original painted alpha bodies based on actual approved cloak/hat/brush, native one-arm stab, diagonal sweep, low heavy and existing straight thrust for J3. Tested actual Canvas no generic duplicate during contact. No basic damage, range, launch or projectile adjustment.

## Gate evidence and qualifications
1. Physical no-ally Q crow flight, E directional plant, R self-healing area, F pull/fringe/core and expansion, I fixed aimed painting and healing. Real Classic Solo and PvP training witnesses, not just source feature names.
2. Actual independent host/guest Chromium contexts via local relay and genuine WebRTC. Five native guest skills, matching HP (R synced own heal), shared F/I cue IDs and held authoritative frame. Existing 14-case I suite passed including mirrored bank, exact weighted edge, late position/protection, and Solo.
3. Actual matched old game art including new painted basic bodies, existing material properties and nine sampled authored effects. Dashed bounds remain functional where relevant; not alternative draw style.
4. Same 122px stance, alpha threshold128: Van Gogh 76.63x122.00 and clear floor baseline, 8 peers 69.77–97.75x117.45–122.00. Added stance motions preserve native proportions: 112.16x112.52, 120.8x121.51, 134.75x97.16 including brush and thick clothing, all ~1.42px floor padding, physical head remains proportionate and ground planted. No stretch.
5. Physical diagonal Q hits the target at depth63 while neutral Q misses; caster y420→505. E directly forward hits, separately tested foe straight behind remains unharmed. F inside core tested and outer space remains clear. I measured explicit angled depth/width/counterplay; complete XYZ across each higher tier untested.
6. Real Canvas and native J1→J2→J3, tap K, hold K and art identifiers recorded. Original dominant grounded thrust remains J3 and old airborne styles unchanged. Standard unbuffed chain emits no projectile.
7. Actual J placed own stroke at (334,420), pulled an enemy set at +8/+2 and dealt passive damage in both modes. Physical W then hold S and R anchored the heal to that exact paint spot, not current caster y=363.09. No scope claim for every multi-player six-stroke ownership arrangement.
8. Actual native strike chains both modes and stroke→aimed R demonstrated. E portable pressure and Q direction read are role utility. Human guard/response beyond fixture not covered.
9. Measured actual rank-I health/energy/CD. R healed four samples from120 to122.08 PvP /125.20 Solo; F struck frames25/40/55/70/85/100 (last largest), PvP 12.597 total; I healed to136.64/152.3 and hit ten times; all timed samples and costs in native JSON. Full upper-tier cooldown/energy matrix not run.
10. Native art and effect phase ledgers, in/out bodies and matching sound cue names; restored base posture both basic chains in runtime canvas. Existing experience of F finished pulse and I award traced.
11. Native boundary witnesses E front-only, Q late angle, F inside/outside and R early brief entry; I fixed authored ribbon tested across depth, direction, range and lock. Not full all-tier moving spatial lattice.
12. Native dual actor/effect art assets drawn separately; F pulse positions and layered I readable boundaries. Human subjective 2v2 crowd and real device camera not reviewed.
13. Role wins via staff-painted control, angled crows, forward sustained flower and self-placed support. Actual self-heal on both active peers.
14. Actual controller invokes wing, plant/seed, lay/root, stir/splash, I star/resolve. Device loudness/human hearing not tested.
15. Real human/native device acceptance untested.
16. R rank III 90 ordinary / 18 boss, once on native entry; lower and PvP ranks unchanged. Dedicated timer vs actual enemy movement checked. Other hits/pull/I cinematics not reclassified as dedicated control.
17. Solo and no-team PvP: Q/E/F/I direct and supporting effects, R self-heal even without ally. E shield remains teammate bonus, not a no-op because flower is native.

## Run
From worktree, `py -m http.server 53866 --bind 127.0.0.1`. Relay separate `$env:PORT=53867; node tools/cdn-local-relay.cjs`. NODE_PATH for installed puppeteer-core and ws.
- `node tools/vangogh-wave6-native.cjs http://127.0.0.1:53866/ native.json`
- `node tools/vangogh-wave6-linked.cjs http://127.0.0.1:53866/ http://127.0.0.1:53867 linked.json`
- `node tools/vangogh-ult-opening-lock.js http://127.0.0.1:53866/`
