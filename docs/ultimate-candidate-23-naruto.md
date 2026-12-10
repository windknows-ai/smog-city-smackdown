# Ultimate candidate 23 — original Naruto / Nine-Tails Rampage

Isolated branch parent 1641fc2. Only Naruto's original I gameplay and its windup map were changed; no other skills, shared mechanics, production or roster changes. Altman prolonged-lock risk remains open and separate.

- Red: original lacked activation position capture, and an outside fighter entering at frame 12 was hit twice for 35. An inside fighter dashing could miss the first intended part.
- Candidate captures the union of the original forward lane and fixed den ellipse at startup. Naruto still dashes to the original calculated landing coordinate. The target releases after its own last eligible phase. Damage, finish knockdown, original area checks and independent protections still travel through the normal attack code.
- Native training: first-only lane receives 15.3 HP at frame 25 then releases. Overlap takes two hits at frames 25/42 up to 35 original cap. +456 and depth +85 only receive the tail hit; +457/+86, independent invulnerability and late entry before the first hit yield 0, no control. Caster recovery 18 after final hit. Real linked Chromium tests verify equal cue, movement/jump/dash lock before impact, synchronous 615.0 overlap and 626.7 outmost edge HP, outside moves and remains 650, both exit.
- PvE original/candidate exact two hits 64.6476 with original battle frames 58/75 and no PvP freeze or position lock.
- Existing five-skill native art/wire tests passed all 60. The dedicated Naruto I cinematic clock and authored fox/cloak artwork passed in normal and reduced-motion settings. Broader legacy clock fixture's F pose-run assertion remains red; I specialist scope did not change F behavior. Test-only option `NARUTO_CLOCK_ONLY=ult` sets exact scope and samples the existing rendered art throughout the sequence.
- Reproduce: node tools/naruto-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/naruto-redesign.js against same URL, also with NARUTO_CLOCK=1 and NARUTO_CLOCK_ONLY=ult. Local logs %TEMP%/smog-ult23-{red,original,pulse,art,clock}.log and smog-ult23-shots.

Candidate Ultimate-only total 23/51. Real phone, human participation and true remote physical-client outcomes not assessed; no deployment, merge, push or character-level acceptance.
