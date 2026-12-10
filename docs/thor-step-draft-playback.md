# Thor grounded step review

One original non-contact weight-transfer sprite based on the real `art/thor.webp` and `spr/thor.webp`, with original-51 `spr/odin_w.webp` as render-language and camera reference only. The 1402×1122 RGBA file is `art-review/new23/thor/thor-step-v1.png`; alpha silhouette (threshold 192) bounds are (196,14)–(1020,1105). Hammer, boots and cape are intact. The new silhouette is taller/narrower than the planted old guard and reads as an actual step at combat scale. This is one frame, not a finished gait cycle.

It requires `?newKits=private-twenty-three-mechanics&thorArtDraft=1&thorStepDraft=1`. The Thor-only adapter uses original walk phase and facing; grounded non-running held-hammer steps may use the draft. Original idle, other movement phases, attacks, and away-hammer movement are unchanged. No runtime physics, hitbox, attack timing, movement, or balancing changes.

Two actual Chromium clients over localhost replayed real arrow input (left and right), drew correct facing and grounded phase on both, and returned to idle. Two image requests with stepping switched on, zero stepped asset requests off; zero script errors. Compare `Dot-QA/thor-step-review/final-1/thor-0-1.png` and `final-0/thor-base-0-1.png` (arena lighting was randomized independently). Local paired existing heavy/guard regressions passed: left and right charged damage 8.4 at range 96 frames 6–12, outside zero, tap 3.78 at range 66 frames 7–12, held/away R both damage 5.6 with shield 12. The new step did not alter any of those outcomes.

Not accepted as final art. The movement-to-idle cut and full stride need motion review; recoil remains intentionally untouched after the generator declined that independent request. No official or hosted changes.
