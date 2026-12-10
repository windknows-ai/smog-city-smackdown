# Ultimate candidate 18 — Lu Bu / original roster

Isolated candidate parent abaee6c, no launch, merge or unrelated reforms. Only Lu Bu's original Ultimate runtime in heroes/imperial.js was changed. The known good basic attacks and all other skills are unmodified.

- Red: original runtime did not pin a valid target at activation; a target initially outside that subsequently moved into the proposed sweep took 33.6 HP in the controlled fixture.
- Fix: lock original targets according to the union of the two native halberd lanes and final native circle, snapshotted with original position/facing; release each target after its last eligible native stage. Keep all normal non-dodge invulnerability, caps, PvE timing and art. No delayed acquisition.
- Native PvP: front at +305 reach hits at combat frame 30 (20.16 HP), rear at -305 hits at frame 56 (20.16), and exact depth +63 gets only the final circle at frame 79 (13.44). Each one releases at their own final stage. Overlap fixture gets two hits totaling 33.6 and caster recovers 18 frames after final damage. Front +306, depth +64, late entry and defense invulnerability take zero.
- Actual linked Chromium: same cue ID on both, same HP 615.0 in close and outer-edge trials, actual movement/jump/dash could not move pinned target before eligible hit. Outside retained 650 HP and could move. Both returned from cast. This is one machine with two real browser clients, not a human/phone or physical WAN check.
- PvE before/after: exact 85.1392 HP from two geometrically eligible strikes; first/last 63/112, no PvP-style stop or pin. Native five-skill/visual/wire regression passed both modes with 14 cinematic frames and the layering test passed (foreground weapons/torso clear, underneath HUD).
- Reproduce: node tools/lubu-ult-lock.js http://127.0.0.1:53171/ --baseline (old path) and --online (candidate), tools/lubu-render-layers.js and tools/lubu-redesign.js against same URL.
- Local logs: %TEMP%/smog-ult18-{red,original,pulse,art,five}.log and screenshots in %TEMP%/smog-ult18-shots.
- Candidate Ultimate-only total: 18/51. Not final character or release acceptance.
