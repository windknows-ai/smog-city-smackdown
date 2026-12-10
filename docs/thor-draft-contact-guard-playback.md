# Thor held-hammer draft body: actual localhost gameplay review

Base `d763397`. Private mechanics roster already requires its local test port and `newKits=private-twenty-three-mechanics`; these optional body draws also require `thorArtDraft=1`. Outside the prototype no images load or draw. No combat or movement state, hitbox, damage, controls, skill sequence, defense, timing, health or network changes.

- **Charged heavy (HC)** uses the reviewed 1536×1024 held-hammer contact pose, only for grounded, hammer-in-hand HC active ticks **6–12**. It shares the actor ground and mirrored facing and is painted at the game's 122 px body height. Authored foot y1002 / hip-projected ground x714 are fixed; hammer right edge x1464 is about 93 world units from body ground pivot, consistent with the unchanged 96-unit native reach. Uncharged H is shorter (66) and keeps its former pose. No doubling the existing lunge/rotation on a pose that already has a painted lunge.
- **Held R** uses the new 1324×1188 transparent `art-review/new23/thor/thor-r-held-guard-review-v1.png` only during the existing R active/short follow-through ticks **5–14**, not while hammer is planted/returning. Match pivot x691 / foot y1150 at the same body scale. Its preview was generated with actual `art/thor.webp`, `spr/thor.webp`, and `79025df:spr/odin.webp` as known subject/appearance and original artwork references. The new drawing braces the existing hammer without a painted shield or presentation halo; the original guard layer still applies. The captured in-game shield sometimes sits in front of the face from this angle; carry that visibility check into final art review rather than changing shared effects here.
- The separate hit-recoil image request was declined by the built-in generation service at safety review. No alternate versions were requested and no substitute frame or change to Thor hurt logic was made.

## Same-origin paired A/B proof

Two fresh Chromium contexts played in real localhost HTTP+WebSocket and physical K/R/Q, with seeded surrounding fixtures. A/B replays differ only by the draft flag. Candidate both peers draw the correct facing HC contact at 6–12, held R at 5–14, none on tap H or hammer-away R. Post-render captures confirm actual gameplay appearance, not thumbnails. The exact health / active tick / range / shield log matched after excluding render-only counts:

| Scenario | Both peers |
| --- | --- |
| Charged heavy from either side | Native 96 range, active ticks 6–12, one authoritative 8.4 HP contact, visible frame never before/after existing active window. |
| Charged heavy outside reach | No damage despite the attack, normal native phase. |
| Tap heavy | Original 66 range, ticks 7–12, one 3.78 actual damage; no new sprite. |
| R held or hammer away | 5.6 attack damage and 12 shield unchanged; guard body is only visible held. |

Evidence D QA `new23-thor-charged-contact-art/{pair-base,pair-final}/frame-and-hit.json`, eight exact in-game rendered screenshots in `pair-final`. No deployed traffic. PNGs retained for private review; final runtime compression/no excess downloads, full walk/hurt and skill pose set, F/I plate work, real phone and human art/timing continuity acceptance still outstanding.
