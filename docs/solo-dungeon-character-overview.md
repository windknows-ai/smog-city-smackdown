# Solo dungeon character overview

Open with C, Escape or the Character button. Open the five expandable skill details for current rank, actual remaining cooldown, native nominal cooldown/energy, sourced descriptions and rank formula. Close with C, Escape or Resume. This inventory uses game state at the moment of opening; the underlying Solo battle clock, skills, movement and timers stay frozen, then continue from the same tick. Scope is the local dungeon only. No guest/host PvP, stat values, combat logic or content deployment was changed.

The three sections show existing character art/basic profile, live HP/energy/shield and skills, and gear/blessing/status sources. Gear values are stratified with applied caps where the engine exposes them. Individual hit outcomes depend on the target, range, hit count, defense, state and gear. Rank text and the conditional multiplier are not substituted for a guaranteed skill damage total. Unmapped hidden conditions are not displayed as verified live effects. Legacy e37661e training benchmark numbers were intentionally not hard-coded into this later playable build.

To reproduce while serving the isolated worktree:
- node tools/solo-dungeon-character-overview.cjs http://127.0.0.1:54399 [existing screenshot folder]
- node tools/solo-dungeon-overview-progression.cjs http://127.0.0.1:54399 [existing screenshot folder]

Tests drive real input and gameplay rendering in desktop and Chrome mobile viewport emulation. The progression fixture sets positions and credits, clears elite enemies through normal engine damage to exercise its real armor drop and pickup, buys the actual shop scroll with X, then triggers a real skill with the keyboard. No physical-mobile-device or full PvP network test was performed for this local feature.
