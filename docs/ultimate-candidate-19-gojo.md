# Ultimate candidate 19 — original Gojo / Unlimited Void

Isolated original 51 candidate from 2bcd916. No merge, push, rollout or changes to non-U abilities. Runtime change only to Gojo's existing Ultimate in heroes/myth.js.

- Baseline real training shows no position lock and a fighter originally outside entering the radius at battle frame 20 loses 20.95632 HP and gains control status.
- Candidate snapshots the existing ellipse on activation (clamped center 78 forward, radius 255 plus 0.4 body width, depth 155). It preserves the actual delayed field's 36-frame internal beat, artwork, unchanged damage and control, other protections and cap. Advance the original eclipse artwork to fit the shorter opening; release the lock when the domain actually collapses. No additional time stop in PvE or outside-target reacquisition.
- PvP training: +349 horizontal and +155 depth are inclusive actual edges; the next axis unit, a late entry made before impact and independent invulnerability all cause no damage or control. A normal dash in range does not immunize. One strike in the test fixture yields 20.95632 HP and native stun at battle frame 44, caster recovery 17 later.
- Linked Chromium: both clients show same cinematic ID, attempts to move/jump/dash during the held window fail to escape, close and horizontal boundary both 622/622 after hit. Outside remains 650 and can move after the shared opening ends. Both clients leave the cast. No JS errors.
- PvE before/after in identical fixture: one hit 62.37 and original stun at frame 77; never starts a PvP cinematic or activates the PvP position lock.
- Existing Gojo five-skill native visual/wire checks and cinematic frame checks pass. Original portraits/VFX assets untouched. Screenshots saved to local %TEMP%/smog-ult19-shots.
- Reproduce: node tools/gojo-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/gojo-redesign.js http://127.0.0.1:53171/ (and GOJO_CINE=1). Logs %TEMP%/smog-ult19-{red,original,pulse,art,cine}.log.

Updated Ultimate-only candidate total: 19/51. No remote physical clients, human matchup, phone or final release acceptance.
