# Ultimate candidate 14 — Shakespeare / All the World's a Stage

Checkpoint parent: d872efa (Confucius 13/51). Isolated local candidate only.

- Red: original Shakespeare lacked an authored PvP stage and failed the target-pinning test.
- Fix: snapshot the existing weighted 640 ellipse at activation. Preserve closest-first then slot-order spotlight selection. The first hit lands at battle frame 15, subsequent distinct targets at +6 frames. Each target remains fixed through its own strike. The existing authored pull toward center happens at that impact, not during the frozen window; the target is released after its strike so the pull and knockback are not overwritten. Protected targets are not pulled, stunned or damaged; originally outside targets cannot be acquired later. End the cast 16 frames after the last scheduled strike and align the existing curtain visuals to the first hit. No new art, input, wire or shared balance change.
- PvE unchanged: original pull/stun at frame 42, original first hit at 48, no PvP-style cinematic/target freeze.

## Reproduce

Run `node tools/shakespeare-ult-lock.js http://127.0.0.1:53171/ --online` with Chrome and puppeteer-core.

- Tests weighted XY in/edge/out, dash frames, separate invulnerability, entering range after activation, PvE timings, plus nearest-first and tie-by-slot order in a native FFA fixture.
- Two captured targets took one strike each at frames 15 and 21. First target was released while the second was still pinned, first target's post-impact pull did not reset on the next frame, and the outside target lost zero HP.
- Two linked Chrome contexts tested cue ID, movement/jump/dash denial before impact and network HP (0.1 precision), near and at the 640-unit boundary; originally outside moved and took no damage. Both exited the cast. This is one physical machine, no human playtest, no true remote-WAN or phone result.
- Confucius scoped test rerun separately before checkpoint. No rollout; not a character-level acceptance or final release.

Candidate Ultimate-only cumulative: 14/51; the final linked Shakespeare and Confucius reruns both passed.
- Existing Shakespeare five-skill runtime/art regression also passed in training (including the F direction cases and existing painted resource draw assertions). Its screenshot set and JSON are stored in local temporary test evidence; this does not count as manual art approval.
