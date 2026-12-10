# Ultimate candidate 24 — original Oppenheimer

Isolated parent a2e982d. No push, merge, rollout or new roster. Runtime change is only the fictional three-ring I in heroes/oppenheimer-redesign.js and pose alignment to its original asset timeline. Unrelated abilities and shared rules unmodified.

- Original red: lacked activation capture; initially outside entering at frame 20 could take three pulses up to 35, while close target moving away could lose the two early pulses. New capture is the original largest ellipse only, centered at the original clamped 150 forward point. Damage still applies the real smaller/medium/largest per-ring tests.
- Native: near gets three hits at original 42-frame spacing (36/78/120 combat-relative), capped at the existing 35 HP. Max forward +365 or depth +107.45 hits the final ring only (12.2304 in fixture); +366, depth +107.47, later entrants and independent invulnerability take zero. Existing normal dash i-frames don't negate an eligible hit. Caster recovers 18 frames after the final ring.
- Linked Chromium: cue IDs matched; movement/jump/dash couldn't escape acquired position, close HP 615, far edge 627.3 (network precision); outside could move and remained 650. Both restored normal cast state. No JS errors.
- PvE original/candidate matched three hits, 88.2336 HP, frames 69/153 first/last, no PvP-style time stop. Existing five-skill real combat suite including original VFX/wire and nested ultimate radius passed; no new artwork.
- Reproduce: node tools/oppenheimer-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/oppenheimer-redesign.js at same URL. Logs %TEMP%/smog-ult24-{red,original,pulse,art}.log.
- Candidate Ultimate technical count: 24/51. The original spread makes a roughly two-second post-opening lock for acquired fighters; human pacing/team PvP and physical mobile/remote clients remain open. Altman's longer stage remains separately untouched. No character-level or release acceptance.
