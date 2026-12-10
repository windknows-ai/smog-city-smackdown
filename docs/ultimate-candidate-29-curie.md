# Ultimate candidate 29 — original Marie Curie

Isolated parent 6cbd479, no live release or merge. Changed only the timing/target eligibility of the two existing I rings and I-specific authored art timing. Other casts, assets and shared mechanics untouched.

- Baseline reproduced an inconsistency: first ring uses the original weighted 640 acquisition ellipse, while the second could detonate even a zero-stack fighter completely outside: 3.696 HP in the fixture, and 21.48 on an initially-outside fighter entering later.
- Candidate reserves the opening 640 ellipse for the whole cast. Five-stack prime preserved; detonation remains 20 frames after prime and controls only the initially eligible set. The final impact is at battle-relative frame 29 with recovery 18 later. Same existing radiation tick cadence, defenses, stack behavior and cap; no new damage source. When the passive periodic tick falls between the two rings, native total is 21.48 vs 18.48 without it; the detonation is not negated by a normal dash.
- At exact x640 or weighted depth edge an eligible target has both original phases; x641/greater depth/later entrance/independent protection take no I damage or control. Real linked Chromium near and edge agree (647 after eligible radiation tick, 615 after detonation in wire precision); outsider moves freely and stays 650. Same cue and normal recovery on both, no JS errors.
- PvE original and candidate each produce two HP events totaling 49, final hit at frame 62, and no PvP freeze or lock.
- Legacy asset test caught authored I hooks still sampling old raw frames. I-only clock mapping restored its two existing body poses, prime, hit and seal layers. Full prior Curie skill/level-3/native FX and layers test then passed with screenshots (no asset edits); existing F local remains unchanged.
- Reproduce: node tools/curie-ult-lock.js http://127.0.0.1:53171/ --baseline or --online; node tools/curie-redesign.js on same URL. Logs %TEMP%/smog-ult29-{red,original,pulse,art}.log; %TEMP%/smog-ult29-shots.
- Candidate Ultimate-only count 29/51. Human/mobile, team pacing and final integration remain unverified.
