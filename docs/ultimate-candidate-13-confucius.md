# Ultimate candidate 13 — Confucius / Great Harmony

Worktree: isolated from e9b933f, runtime at http://127.0.0.1:53171/.
No deployment, stable merge, new character work or rebalancing.

## Change and reproduction

Before: `node tools/ult-pulse-stage.js http://127.0.0.1:53171/ --heroes=confucius` failed "confucius target not pinned" on e9b933f. Great Harmony had no snapshotted PvP stage.

After: Confucius opts into the existing bounded, single-pulse PvP stage with fire/recovery frames 12/28. The native footprint remains hypot(dx, dy*1.6) <= 640. Existing healing, art, budget, follow-up control and PvE path are not changed. Same-stage targets alone are eligible for the pulse. No new shared logic or network fields.

`node tools/confucius-ult-stage.js http://127.0.0.1:53171/ --online` passed. Requires puppeteer-core and Chrome. The linked run uses two Chrome browser contexts and the existing relay/PvP input and snapshot paths on one physical machine. Target HP wire precision is 0.1; comparing host unrounded full precision to guest truncation would give a false mismatch.

| Evidence | Result |
| --- | --- |
| Native PvP near and exact X=640 relative edge | One 23.31648 HP hit, through ordinary dodge; pulse frame 12; caster recovery 16 frames later |
| Native PvP off X edge and weighted Y boundary | Outside x=641; weighted in (627,80) hits, weighted out (628,80) doesn't; outside neither damaged nor controlled |
| Native PvP original outsider brought into range after start | Not recaptured, zero damage and control |
| Native PvP existing unrelated invulnerability | No damage, no new control |
| Native PvE | No global cinematic/position lock; original control at battle frame 42 and no direct PvE U damage |
| Actual linked PvP near (x=260, caster x=120) | Cue ID equal, position remained fixed through host movement+jump+dash attempt; HP 626.68352 on host to 626.7 on guest; both returned from cast |
| Actual linked PvP edge (x=760) | Same input lock and cue; HP 622/622, both returned from cast |
| Actual linked PvP outside (x=765) | Movement continued once shared cue ended, HP 650 on both, no captured target |
| JS errors | None on either linked client |

Candidate cumulative: 13/51. This is only updated Ultimate acceptance evidence for Confucius; no five-slot/whole-character or final integration acceptance. Real phones, remote physical devices/human matchup behavior and launch release are unverified. No original character roster runtime changes except Confucius' own stage profile.
