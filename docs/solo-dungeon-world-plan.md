# Solo Dungeon World Implementation Plan

**Goal**: A playable floor with local camera and painted original world, not a layout viewer.

**Reference study**: Nintendo's official classic screenshots and official ChillyRoom trailer keyframes (CTrSVxV5OhA and eapGYEDyw6M) show the hero near frame center, opponents/tactical obstructions at actual fight scale, floor extending to the screen edges, tops and vertical faces for walls, fixed overlay HUD and contextual room props. The user-provided passage screenshot also shows neighboring floor beyond a real threshold. Use these spatial rules, not their textures, UI or assets.

- [x] Generate and validate a connected seeded geometry with a junction, alternate paths, optional reward and vendor, elite, boss and exit. Pure tests enforce reachability and door/room alignment.
- [x] Track world coordinates and adapt native engine position bounds only in the isolated mode. A screen-sized camera follows player smoothly, never makes world fit. Simulation and rendering use native hero handlers and sprites; suppress ordinary jump input only.
- [x] Draw original material tiles, wall faces, gate frames/animation and depth-sorted props. Render explored topology only in the HUD. Keep contrast for characters, threats and local F visuals.
- [x] Complete living room state: flood of native monsters, room locks, waves, persistent clear, physical loot and merchant item stands, and next-floor door. Use run credits, original healing/energy mechanics. No global balance/progression changes.
- [x] Verify real input, map seed variation, backtracking, door and projectile collision, vendor inventory, boss exit, HUD, and regression of classic/PvP entry points. Deliver isolated build and record uncaptured limitations.

## Evidence and boundaries

- 256 seed layouts and 64 paired physical floods with the exit open or closed. Original trailer storyboards at one-second intervals show the room-scale fighting, props, fixed HUD, and vendor stands. Nintendo classic floor screenshot supplied the gameplay scale/occlusion comparison.
- Chromium checked ordinary room traversal, gate locks, physical pickups, shop/backtracking, boss, elevator, another seed/floor, chest, each existing skill on both preview heroes, Wukong Q lift, dash/projectile locks, crate break, and emulated mobile. Long-route and elite enemy clearance were fixture-assisted; not human balance or mobile hardware acceptance.
- Original PvP, old Solo and production are outside this feature; a further complete roster/skill-specific map-collision pass is needed before adoption.
