# Ultimate candidate 17 — Qin Shi Huang / original roster

Isolated candidate from 7bbba7a. No merge, rollout, new character work or global changes. Only Qin's Ultimate runtime in heroes/imperial.js changed.

- Before: the original browser test failed activation lock. An originally outside fighter could dash into the court after activation and take 24.024 HP.
- After: opening snapshot uses the actual authored court ellipse: clamped center 145 units forward, horizontal semi-axis 186 plus the existing 0.4 body-width allowance, depth semi-axis 71. All three original beats, ward values, range, role damage budget, and independent defenses remain. No additional attacker invulnerability. Targets in the snapshot remain locked through the final authored beat; outsiders can move once the common opening cinematic ends. Playback of the painted court and existing release schedule is retained.
- In PvP the authored control resumes on the old beat spacing, with activation-relative damage battle frames 36/70/104, and the caster is free 17 battle frames after the last hit. The original beats are intentionally spread across 68 battle frames. This creates a more sustained lock than a one-pulse Ultimate; real-human pacing and multi-human team play are not approved by these tests.
- Actual eight-direction/geometry/protection fixtures: close and horizontal +347/depth +71 boundary take all three hits, original cap 24.5 HP. +348, depth +72, behind, late entrants and last-standing independent invulnerability take zero and no control. Normal dash does not negate valid hits.
- Linked two Chromium contexts: equal cue IDs, movement/jump/dash held against active strike, same 625.5 HP at both the close and 347-boundary trials; originally outside moves and stays 650. Both clear the cast at the end. No JS errors.
- Original and staged PvE match: three hits, 66.66 HP, first/last battle-frame deltas 69/137, no PvP-style cue or locking.
- Existing halberd layering test passed (ground guide below actors, halberd above, tags higher across windup/impact, mirrors and edge). The Qin body armour regression passed all 24 pose, host/guest fallback, and expiry cases. No F behavior changed.
- Reproduce: node tools/qin-ult-lock.js http://127.0.0.1:53171/ --baseline and --online; node tools/qin-halberd-layer.js and tools/qin-armor-material.js at same URL. Local evidence: %TEMP%/smog-ult17-{original,pulse,layer,armor}.log.

Updated PvP Ultimate-only cumulative: 17/51. No phone, WAN physical-device/human, whole-character or release acceptance.
