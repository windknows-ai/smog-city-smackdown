
# Captain America · private gameplay candidate

Base: original 51 at 79025df. Default URL remains original 51. Captain registers only on localhost with newKits=captain. No suspended prototype files restored, no production release.

## Mechanics

- Q: one damage contact per enemy for a throw; returning shield follows the Captain's position. Each grazed teammate receives up to 7 barrier once on return, never on the outward leg.
- E: front-only damage reduction during the advance; each nearby rear teammate gains +12% on their next successful Q/E/R/F hit within 5 s. Misses, blocks, basics and reflected hits do not spend it. No stacking.
- R: 12 shield on the nearest living ally in range, self if none, with strike ahead of their position. No stacking.
- F: frontal in-hand strike or the captured trajectory of the still-airborne shield. Commits to its route at activation, not after extra wind-up; 50 energy. Ordinary dodge invulnerability alone does not stop an in-lane hit; other protection remains.
- I: 155 energy. Initial cast releases into a 3.5 s independent moving defence with a single 24 HP team pool. Front hits can consume it for nearby allies behind; solo Captain can use the pool. Press I again to trade the remaining pool for a wave, up to 18 neutral PvP damage, reusing the one existing cast budget. PvP release cannot pick up someone outside the initial activation's eligible lane. PvE has no PvP time stop or global projectile purge from this ability.
- Passive: +3 energy on actual protection absorbed from his grants, once per 6 s; not on cast.

## Calibration versus original support roles

Rank-I base cooldown seconds after the unmodified engine multiplier. Q/E/R/F raw damage remains 6.5 / 5.2 / 2.6 / 11.7. Energy stays 0 / 0 / 0 / 50 as in old supports. Actual damage varies with role and elemental matchup, PvE environment, and opponent state.

| Role | PvP HP | Q / E / R / F cooldown | PvP I energy | Native F / I damage cap |
|---|---:|---|---:|---|
| Captain | 115 | 7 / 9 / 10.52 / 13 | 155 | 13 / 22.75 |
| Ranger | 130 | 6.5 / 7.8 / 11.7 / 9.1 | 120 | 13 / 22.75 |
| Gates | 132 | 6.5 / 7.15 / 11.7 / 11.05 | 120 | 13 / 22.75 |
| Yuan Longping | 132 | 6.5 / 7.15 / 11.7 / 9.1 | 120 | 13 / 22.75 |

PvE dummy actual Q/E/R/F: 6.435 / 5.148 / 2.574 / 11.583. PvP test Q 3.2955, F held 5.9319, optional I 18 for an eligible opponent and zero for a later entrant. The E test was 2.6208 → 2.935296 (+12%). Layered shield example: front hits split the pool down to 10.8 then 0, a rear hit did not deduct from 24, and the passive awarded exactly 3.

## Evidence boundaries

The browser local tests use real input and manually stage player/target positions; PvE Boss verification uses normal native target/damage functions in a fixture. No human balance or physical phone acceptance. The separate four-tab test uses the existing relay and observes the authoritative combat results on each peer. No accepted portrait / Sprite / individual animations / custom plaque or final F/I effects in this gameplay-only lane. Original stars are test visuals, not proposed assets. The pool value is synced for its test effect but still needs a finished readout treatment with approved art.


## Defense art slice

An original painted barrier is drawn by the candidate-only renderer at the existing E/R/I protection objects, with the Ultimate opacity tied to its already-authoritative remaining pool. The 200 × 300 RGBA WebP is 12,882 bytes. No collider, duration, ability, registry or network rules changed. The Q throw, F strikes and optional I wave still use diagnostic markers; do not treat those effects as finished.

- Red verification: `CAP_VISUAL=1 node tools/nw-captain-linked.cjs` hit the expected R Canvas-asset assertion before the renderer/asset was added.
- Green: the same four Chromium peers passed the R and I Canvas draw assertions for the decoded WebP and the native Q/E/R/F/I linked cases. Host/guest I captures: `smog-captain-ward-host.png` / `smog-captain-ward-guest.png` (temporary local QA outputs). I still recorded 282 HP for the original eligible opponent and 300 HP for the late entrant on all peers. The files were reviewed for position and transparency.
- Character art remains incomplete. The original Washington roster sprite and portrait were inspected as references; a request that supplied the real Washington sprite to the image tool was rejected at the output stage. There is no accepted dedicated Captain portrait or animation set. The screenshots explicitly do not qualify as a full character visual pass; the Captain body still fails the visual completeness gate.

- Native classic Solo regression (not connected dungeon): used the existing picker selection and start flow, waited for the natural first wave, staged positions only, then issued real Q input. The exact naturally spawned goblin (ID 5) went from 28 to 21.565 HP; Q cooldown was positive (390 ticks), no world stop/cinematic. Confirmed the original Solo opening skill ranks Q=1/E=R=F=0 and I locked, without modifying progression. The same browser test also passed deterministic training five-slot and native Boss target coverage; no new linked/device/visual gate.

## Linked defensive-line expiry

Added a second native I case to the existing four-Chromium relay test. Without pressing I again, all peers see the 24-capacity line and draw the same decoded ward texture; when its configured 210-tick lifetime expires, the authoritative recast flag is false, the objects clear on all four peers, and the texture stops drawing. Both opponents remain at 300 HP and only one cast is counted. Separate optional early release still hit the opening-eligible opponent for 18 and did not hit the late entrant. No production or gameplay code changed.

The ward is original effect art from 88c7222, not character art. Repository history checks for art/captain.webp and spr/captain.webp found no approved originals. To unblock quality review, use approved full-body key art plus a transparent stance and matching attack/walk pose sheets, together with approved shield, F and I wave visuals. Washington is a style reference only, not a substitute.
