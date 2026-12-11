# Gilgamesh isolated review (Wave 11)

Cumulative private bridge base `c1f652c01812596145353a9b9d63d05d2bcbe353`;
canonical private reference `067e96b`. Default remains 51 roles. Enable only
the private localhost roster with `?newKits=private-eighteen-release`.
No campaign, production, shared protection, stage duration, cost or damage change.

| Slot | Native / true linked evidence |
| --- | --- |
| Q | Sword follows a straight lane and lands as the first distinct armed source. Neutral linked 8. Native cooldown 390f. |
| E | Spear lands in a separately aimed lane. Neutral linked 10. Native cooldown 510f. |
| R | Neutral linked 4 with a real self-only 8-point shield. Native cooldown 600f. |
| F | 50 energy, native 840f cooldown. No placed weapon: no payment or cue. Real local cinematic; 18 in matched neutral linked case. Normal dash inside cannot avoid damage; a space miss or separate existing protection can. Only farthest weapon is consumed; two-weapon native hit refunds 5 energy as before, once per eight seconds. |
| I | Opening-based two-weapon single-hit values 35 intersection / 29 one lane / 21 empty. Original cap, two lanes, target lock, and timing retained. Both clients see the scoped I cue and the authored gate without pausing the match clock or outside players. Inside target held despite physical movement/jump/dash; separately an initially outside target physically moved unharmed during I. |

## Fixed

- F acceptance could charge 50 for a valid planted weapon about to expire,
  then produce no recall. Reproduced with 1–5f left in PvP and Solo. At payment,
  record the existing eligible weapons for this cast; the actual release at
  +6 can still recall its reserved weapon, without making other expired or
  replaced weapons available. Original farthest selection and hit route remain.
  The earliest source path hits the fixed fixture at +10. Includes eight
  durations in both modes, including unchanged 10/30/100f references.
- Before, Q/E/F/I used narrow rotated ellipse previews even though collision
  uses a 1.58-scaled directional capsule. Project the existing capsule
  accurately with guide radius 27 for Q/E and 29/35 for recall. No distance,
  aim, attack height or geometry is changed.
- I already used `new18UltCueView()`, not a blanket cinematic freeze.
  Added the existing painted royal gate to that scoped cue's world rendering
  behind the characters; original actor poses, equipment, plaque and return
  flight effects stay. No camera/world pause or extra target hit.
- Grounded light previously rendered the same native stance/stride keyframes
  as heavy. Two approved-style light frames use original gold armor, cape
  and boots with matched feet pivots; heavy reuses its existing distinct
  authored heavy contact image with its original anticipation. Air routes
  and identity assets stay. Role-only audio covers swings, contact, block,
  absorption and skill routes.

No special timed control to extend: Q/E 9f, R11f and F16f are ordinary
impact reaction values, I's 20f/knockdown and original opening target lock
are not a new timed root. Actual Solo goblin, flying Drone and Golem/Boss
were checked without a global freeze. No ally is required for any effect,
including the Q/E/F weapon supply loop and I temporary fallback blade.

## Evidence and limits

QA folder `wave11-gilgamesh-17`: `training-candidate.log`,
`expiry-{baseline,candidate}.log`, `pve-candidate.log`,
`linked-first.log`, `basic.log`, `audiovisual.log`, and Canvas capture
folders. Fixture scripts in `tools/gilgamesh-wave11-*.cjs` use candidate
localhost :53985 and local paired relay :53767. All skills were verified
via actual physical guest Q/E/R/F/I keys; host moved with physical keys
during both I boundary cases. Headless controlled testing does not
establish human, phone, WAN or production acceptance. No deployment.
