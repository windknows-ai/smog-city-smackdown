# Ultimate candidate 20 — original Zeus / Wrath of Olympus

Isolated original-roster candidate parent 9494555. No merge, push or rollout. Runtime change is limited to HULT.zeus in heroes/myth.js. No original art assets or non-U abilities were edited; art integration belongs to separate review and isn't approved by this test.

- Red original: no activation pin. Initially outside entering at frame 20 before the actual storm took three hits and the full 35 HP cap; near upper fixture could drift out of the first cell.
- Candidate: captures only the union of the three true authored cells, using original opening facing/origin and the preexisting body-width margin. Each qualifying target releases after its own last original cell, not after an unrelated cell. Knockback, extra invulnerability, damage cap and per-cell area checks remain. PvE code path untouched. The existing cloudy windup art is sampled against the shorter opening. No new palette, VFX art or global state logic.
- Training: overlapped target receives three hits/35 HP total (cap), first/last battle-relative frames 32/76, then caster recovers 18 frames later. At forward +510 only last at 76 locks/hits, at exact depth +112 only middle at 54 locks/hits. +511, depth +113, independent invulnerability, or initially outside and entered before strikes all take no damage/control. Normal dash does not negate hit.
- Real matched Chromium clients: same cue ID; user-facing movement/jump/dash stayed pinned before the eligible strike. Same near health 615 and edge health 622.4 at network precision; outsider could move and stayed 650, both exited cast, no browser errors.
- Actual PvE before/after: the same 3 hits/107.1408, first/last frames 65/109, no PvP-style timing or position locks.
- Existing Zeus five-skill and painted pose/impact/wire tests plus dedicated cinematic clock/asset test passed and saved local screenshots. This is regression of existing assets, not new art signoff.
- Reproduce: node tools/zeus-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/zeus-redesign.js at same URL, also with ZEUS_CLOCK=1. Evidence %TEMP%/smog-ult20-{red,original,pulse,art,clock}.log and smog-ult20-shots.
- Candidate Ultimate-only cumulative: 20/51. Human matches, true phones and remote physical clients remain unverified; no character-level or release approval.
