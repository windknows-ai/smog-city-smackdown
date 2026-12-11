# Private New18 PvP range review

Base: exact 3b1aedb. Scope is PvP only; Old51, PvE, normal damage budgets, timing, cooldowns, shot count, I lock/commit logic and production untouched. Four fighter code files and one renderer only. Live room witness uses native guest key inputs, real game simulation and local worker handlers; no online traffic. Five archived roster IDs not enabled in this private runtime were not measured.

## Geometry selected for isolation

Coordinates are arena units (X in travel direction, Y across lanes, Z vertical). Landing shapes are ellipses, moving paths use the engine's approximate perspective-normalized capsule. Listed amounts are character base shown by the engine before matchup modifiers.

| Move | Baseline | Candidate | Kept |
|---|---|---|---|
| Lin Dan E net drop | Center x98, Rx48/Ry34 | Center x108, Rx58/Ry42; near boundary stays x50 | Z&lt;48, 6 at rank 1, one stationary landing, same drop timing/actions |
| Hamilton Q safety-car line | 113 long, R27 (~17.5 Y on straight line) | 137 long, R34 (~22.1 Y), same steering | Z&lt;48, 6.5, one rolling pass and existing per-target contact cap |
| Verstappen E inside pass | R28 (~18.2 Y straight) | R36 (~23.4 Y straight), 13 existing steps at same speed | Z&lt;48, same movement/reach time, one per-target settlement |
| Kobe R bank shot | Center x100, Rx47/Ry29 | Center x111, Rx58/Ry36; near boundary stays x53 | Z&lt;61 in contact predicate, 4, one ball, same bounce and flight time |
| Haaland E first-time shot | 78 long, R24 (~15.5 Y straight) | 98 long, R32 (~20.6 Y straight) | Z&lt;50, 8 raw kit value, one shot and same pass-ready variant/cancel rules |

Lin/Kobe use landing ovals drawn directly from packed radii. Racing draws the same path capsule in arena units as a translucent warning beneath the authored car; directional steering is captured rather than tracking the opponent. Haaland E draws the remaining geometric lane at the same radius, with the existing ball/trail as the moving effect; other Haaland shots and the shared final-strike renderer are not altered. No new art or projectile piles. Other conditional abilities were not inferred to be weak from a static no-hit case. Keeping their special conditions preserves the kit; e.g. Lin R needs an incoming projectile, Hamilton R supports allies, Max R requires a recent route, Haaland F needs the run onto a far-post pass and several I skills take a second action.

## Old51 exemplars

Actual 10-unit PvP training scan, same origin and board: Buffett F (Market Swing) covers at least x426 by y +/-56 in this window; Hawking E reaches x326 on center and x276 at y +/-56; Jack Ma Q (Express Delivery) reaches x346 at center and x326 at y +/-20; Bruce Lee Q (Inch Step) reaches x316 at center and x306 at y +/-56. Those four are different purposes: an advanced area threat, zone placement, parcel placement with a later movement payoff, and a targeted gap-closer; not a shared default target. Mbappe E (wider midrange strike) is a nearer comparison to fixed landing moves: x196 center, x166 at y +/-32. Bolt Q is a comparable forward-pressure reference at x146 and y +/-32 in the scan; Max E keeps directional diagonal rather than copying wide straight reach. Narrow end-point trails should not be read as retargeting or guaranteed contact.

Local recipes: `node tools/new23-range-grid.cjs <checkout> <out.json>` and `node tools/new23-loopback-relay.cjs tools/new23-range-native.cjs private-eighteen-release <out-dir>`. For baseline live repeat set `NW_RANGE_BASELINE=1` plus `NW_TEST_HTTP_ROOT=<exact-3b1aedb-checkout>`. Both tools use local Chromium; the existing harness redirects the worker namespace to loopback and blocks non-local requests.

## Measured candidate results

108 single-input slot scans (18 active New18 + nine Old51, Q/E/R/F; 43 X points, seven Y lanes, and nine Z probes at a representative point per slot). Only the five selected records differed; all previous sampled hits remained hits, selected Z results were identical, and all 103 unselected records including Old51 were byte-identical as JSON objects. The scans are single-input screeners, not full phase/target/chord acceptance; I was intentionally not part of the sweep.

- Lin E reached X146 -> 166 on center; at Y +/-32 it reached 106 -> 136.
- Hamilton Q reached X136 -> 166 on center, and gained Y +/-20 through X146.
- Verstappen E reached X116 -> 126 at Y=-32 and X136 -> 146 at Y=-56 on its inside lane. The actual steering path remains unchanged.
- Kobe R reached X136 -> 166 at Y=-56 and X116 -> 146 at Y=-20. It remains a bank toward one corner, not a straight attack.
- Haaland E reached X96 -> 126 on center, and gained Y +/-20 through X96.

Training target moved across the lane at four arena units/frame from frame 8 up to 76 units, both directions. Both directions still outpaced Lin E from its center. The newer Haaland E caught both trajectories at the selected center sample; Kobe R gained one side but the opposite side escaped. That deterministic trajectory starts before the segmented travel windows and is not a dodge-state test. At matched Old51 medians, both trajectories escaped Buffett F and Jack Ma Q; Hawking E hit one direction; Bruce Lee Q followed both by existing move design.

## Native loopback A/B

50 cases, five trials each on both arms. Guest used the real skill key, host ran authoritative adjudication, guest acknowledged actual HP and geometries. Baseline missed each expanded probe; candidate hit it for exactly the same amount as its retained core probe (Lin 6, Hamilton 6.5, Max 8, Kobe 4, Haaland 8). The expanded host-relative points were (158,0), (155,0), (100,-23), (158,-45), (116,0), respectively with Z=0. Off-axis, high target, and native Shift + sideways escape still missed for all five. The escape displaced the target 75 to 130 Y units; it verifies movement counterplay, not an exhaustive dodge-i-frame gate. Every cast incremented exactly once. Added warning metadata arrived on the guest within two FX frames. Two real local browser seats; no WAN, mobile or external relay claim.

Quantity decision: one distinct action like a drop, bank, quick shot or a car pass should not become a same-point burst. This candidate changes spread/reach only and adds no additional damaging object. The remaining 13 active roles were scanned for Q/E/R/F coverage, not broadly changed on a static result alone; the five art-blocked archived routes are out of this build and need different fixtures before any range call.
