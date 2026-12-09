# Solo Dungeon World Implementation Plan

**Goal**: A playable floor with local camera and painted original world, not a layout viewer.

**Reference study**: Nintendo's official classic screenshots and official ChillyRoom trailer keyframes (CTrSVxV5OhA and eapGYEDyw6M) show the hero near frame center, opponents/tactical obstructions at actual fight scale, floor extending to the screen edges, tops and vertical faces for walls, fixed overlay HUD and contextual room props. The user-provided passage screenshot also shows neighboring floor beyond a real threshold. Use these spatial rules, not their textures, UI or assets.

- [ ] Generate and validate a connected seeded geometry with a junction, alternate paths, optional reward and vendor, elite, boss and exit. Pure tests enforce reachability and door/room alignment.
- [ ] Track world coordinates and adapt native engine position bounds only in the isolated mode. A screen-sized camera follows player smoothly, never makes world fit. Simulation and rendering use native hero handlers and sprites; suppress ordinary jump input only.
- [ ] Draw original material tiles, wall faces, gate frames/animation and depth-sorted props. Render explored topology only in the HUD. Keep contrast for characters, threats and local F visuals. 
- [ ] Complete living room state: flood of native monsters, room locks, waves, persistent clear, physical loot and merchant item stands, and next-floor door. Use run credits, original healing/energy mechanics. No global balance/progression changes.
- [ ] Verify real input, map seed variation, backtracking, door and projectile collision, vendor inventory, boss exit, HUD, and regression of classic/PvP entry points. Deliver isolated build and record uncaptured limitations.

