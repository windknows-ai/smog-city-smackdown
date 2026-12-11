# Wave 5: Bruce Lee
## Exact role delta
- Normal three-light / heavy / charged-heavy animation routes use the approved 2D sprite poses for straight, palm, side kick, low heel and hook. Feet remain anchored. Active contact paints one body, not a generic strike plus an old pose. Distinct light/heel/guard sounds use the existing sound engine. No replacement portrait, scale policy or global rule change.
- PvE Rank III Q now gives 90 sim ticks of clean, grounded ordinary-monster stun in lieu of the old airborne knockdown on that path. Rank I/II, PvP, airborne/ground-protected/armored elite and boss paths stay as before; hit, charges, movement and next-hit buff intact.
- E and individual F kicks now exclude opponent heights above the drawn hit band. Same-direction normal scope remains; proved grounded and normal airborne contacts without invisible extremely high catches. F ignores a too-high candidate rather than blocking a legitimate closer kick. E Rank III copy reports its actual 3× armor poise damage in English and Chinese, removing an inaccurate promise of guaranteed boss stagger.
- I retains captured-primary damage, timing, caps and no late catch. A secondary in-range opponent now retains the original intended 90-tick PvP stun after a normal follow-up. No protected-target or ally hit; original PvE 180-tick ordinary bystander duration persists through ordinary hurt resets, no global PvE freeze.
- Triple jump where originally supported, Be Water perfect-dodge/three increased hits, original energy and recovery remain intact. Existing R checks continue to distinguish source, whiffs and late guarded inputs. No addition of the previously rolled-back dedicated E cancel.
## Evidence
- `bruce-wave5-control.cjs`: both modes, true simulation, proof before/after: Q III 75 (knockdown cycle) → 90 (grounded stun); E and F reject separate high Z while F still lands all 5 ground pulses. Q I stays 75 in Solo.
- `bruce-wave5-awe.cjs`: 27 → 90 ticks with an actual normal follow-up, protected bystander unchanged; `bruce-ult-lock.js` tests prior range/late entry/ally and PvE parity.
- `bruce-wave5-basic.cjs`: 20 separate active pose draws covering both faces and modes, five distinct approved assets, one body and invariant origin.
- `bruce-combat.js`: native + passive, separate visual F/I clocks and linked real-room guest keys; `bruce-wave5-audio.cjs`: actual output from Web Audio.
- 16-point machine gate only on the cumulative integrated candidate after its exact test; #15 real human play, public network and physical phones not inferred. Local only; no release.
