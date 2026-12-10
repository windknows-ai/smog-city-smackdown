# Ultimate candidate 21 — original Odin

Isolated candidate from 035ded1. No push, merge, production rollout or non-U changes. Odin's distinct Ultimate root remains intact; this is not a Thor/new-roster change.

- Old engine red: opening doesn't capture. An originally outside fighter moved in at frame 20 and took two hits (24.5 total). A close, outward-moving defender escaped the first rune.
- Candidate fixes the three original rune ellipses at opening orientation and coordinates. Each original target is position-locked only until its own last applicable native hit, with no recapture. Original normal-target root and unique rune assets remain, as do the cap and separate defensive rules. The existing painted roots are mapped to the shortened PvP windup. No global/protocol changes.
- Native overlap takes two hits, 24.5 HP at original cap, at battle frames 32/48. Horizontal +460 only hits the last rune at frame 64; original depth edge +82 only hits the middle at frame 48 and retains its root. +461/+83, late entry and independently invulnerable defender take zero, no control. Normal dash doesn't negate an eligible rune; target unlocks on its last strike. Caster recovers 18 frames after the last rune hit.
- PvE original/candidate parity: two hits, 72.561 HP, battle frames 65/81, no PvP-style cue or lock.
- Existing Odin five-skill native art/wire and cinematic regression plus screenshot capture are kept separate from the targeted mechanical acceptance.
- Reproduce: node tools/odin-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/odin-redesign.js at the same URL (and ODIN_CLOCK=1). Local evidence %TEMP%/smog-ult21-{red,original,pulse,art,clock}.log and smog-ult21-shots.

No whole-character completion or final integration/remote physical phone/human acceptance.
- Both actual linked Chromium clients passed: same cue ID; opening movement/jump/dash input cannot escape a captured rune; close health 625.5 matches; outer boundary host 634.04 matches guest 634.0 at network precision. Outside moves and stays 650. Both clients restore control without JS errors. Existing five-skill+art and clock fixtures passed.
- Candidate Ultimate-only cumulative: 21/51.
