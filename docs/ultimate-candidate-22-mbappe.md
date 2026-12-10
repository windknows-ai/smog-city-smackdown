# Ultimate candidate 22 — original Mbappe / The One-Two

Isolated candidate from 7aa252f. No new roster, shared rules, release, merge or push. Runtime change is exclusive to Mbappe's I; approved local F visuals are untouched.

- Red/baseline confirms no opening target lock. An originally outside defender entering before the two contacts is hit for 35; a valid near defender can dash out before both.
- Candidate captures original clamped pass and finishing ellipses, including their individual horizontal/depth margins and original strict Z<52. First-only targets release after their pass; overlap and finish targets remain locked through the finishing shot. Both authored movements, scope, shot audio, spacing, defenses and cap remain.
- Native PvP: overlap hits twice at frames 30/61 for original 35 HP cap; caster exits 18 battle frames after the finisher. Horizontal +324/depth +66 qualify for finisher, +325/+67 not. At Z=51 both hit; Z=52 and a high target that lands before impact are not recaptured. Outsiders entering horizontally and separate invulnerability also take no damage. Normal dash does not cancel a qualified hit.
- Prior/candidate PvE same two hits and 42.4788 HP at original frames 63/94; no PvP-style freeze or target lock.
- Actual linked Chromium: same cinematic ID; near 615 HP, boundary 628.2 at wire precision, outside moved and remained 650, both exit cast. Existing authored F/I clock, audio, rendered films and original world FX verified.
- Existing five-skill browser regression originally falsely failed F in both before/after runs because its test cleared the cast buffer during presentation freeze. The test now lets the real cinematic end and one actual gameplay tick consume input first, without changes to production F; all 42 cases, 12 decoded assets and wire checks pass. Screenshots under %TEMP%/smog-ult22-shots.
- Reproduce: node tools/mbappe-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/mbappe-redesign.js and tools/mbappe-cinema.js with same URL. See %TEMP%/smog-ult22-{red,original,pulse,art,cine}.log.
- Candidate Ultimate-only cumulative: 22/51. Not a whole-character or release acceptance; remote physical devices, phones and human matchup unverified.
