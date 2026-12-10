# Musk — Wave 1 exact 526f319 acceptance ledger

Canonical items #1–14, #16, #17 apply. #15 human accept/repeated physical-device play is explicitly excluded this wave, not declared passed. Tests must run with loopback-only transport and shared browser scheduling. Baseline source initially unchanged; exact role changes listed only after reproduction.

- Q Jetpack: airborne forward entry, natural touchdown explosion, per-launch recall attached to original landing, no ally required.
- E Falcon Rocket: forward projection and optional vertical lane trim (left/right face, controlled Up/Down), then persistent one-shot matching impact or recall landing. No ally required.
- R Heat Tiles: self shield/absorption, meaningful defensive benefit and recall detonation; actual defense is not teammate-dependent.
- F Starlink: full-street moving scan plus resource cost, recovery return in opposite current facing; local PvP ceremony not full-screen. Watch PvP 50 cost/20 cap, asymmetrical release vs I, avoid counting global/synthetic held frames as control.
- I Starship: opening eligibility, original crowd-weighted primary landing, weak hit on other eligible opponents, bespoke scene. Distinguish outside target, protection, late entry, PvE no global cinematic lock and slow motion; preserve original separate source.
- #16 source shape: no advertised crowd-control specialist move in Musk's five. Q/E/R knockdowns where allowed and F's generic hit flinch are not a role-owned control guarantee. I enemy knockdown/stagger differs by mode. Keep ordinary reaction vs real bind split; do not add a new control mechanic to hit a checkbox without explicit identified requirement.
- #3 verify the painted craft/tiles/character and procedural guide/light separation; not automatic pass just because art files exist.
- #6 requires dedicated stance and gait actually attributable to Musk, distinct from generic wobble or indexed pose. #6/#8 classify A4 and heavy actual hit/branch outcomes; #7 tests Reusable Rockets vs its actual cooldown/recall behavior. #14 trace sound event and emitted WebAudio signal; do not claim subjective player listening.

## Loopback observations on exact 526f319

| Item | Result | Evidence and limits |
| --- | --- | --- |
| #1 five skills | Native mechanism sampled | Q landing / recovery, E booster / recovery, R self absorption / manual burst, F native sweep / return, I Starship; tested both modes and did not rely on ally. |
| #2 F / I | Native clock and lock sampled | F local cinematic, PvP F damage tick +32; I full bespoke cinema, two opening eligibility cases and protection/late/outside checks, landing +118 and recovery +18. PvE I landing approximately +151 with no PvP cue. |
| #3 authored art | Native sampled | Authored body poses and boost/exhaust/return/tiles/ship/stage painted. Functional scan guide is aligned to gameplay and does not substitute for the authored vehicle. Whole-game style acceptance is not an automated claim. |
| #4 body/proportion | Native sampled | 228 × 320 source, nominal SPR_H=122, physics 40 × 88 in either mode. Same art/foot anchor in both. |
| #5 reach/mobility | Partial | Native Q flight/triple-jump unchanged, E lane trim implemented, F street sweep and I edge/late lock tested; no claim of complete XYZ boundary coverage for all five. |
| #6 dedicated basic and heavy | Native sampled | Authored Musk idle and distinct k0/k1/k2/k3 gait painted in both modes. A1–A3 do not launch; A4 launches one rocket (10.164 PvE / 6.0984 PvP on fixture); charged heavy launch (18.48 / 11.088). Normal A4 and charged heavy source/animation preserved. |
| #7 passive actual value | Native recall sampled | Reusable Rockets repeat press during live Q/E/R/F window arms or releases the relevant action from the original launch. Separate HUD and exact cooldown factor provenance below. |
| #8 hit-confirm/punish | Baseline defect found | Clean A4 rocket damages target but does not set native confirm, so PvP ground recovery treats it as a whiff. Candidate scoped to live same-cast rocket and actual unguarded, unshielded HP settlement. |
| #9 cost and budget | Native sampled | F 49 rejected, 50 deducted; PvP F sweep/return holds cap 20 on target; sampled I costs 80 PvE /100 PvP and 48.30/28.98 damage on equivalent targets. No full build-balance claim. |
| #10 action timing | Native sampled | All five native body pose branches rendered in each mode. F is painted t=0-12, emits sweep at t=10, and returns to regular pose after its shortened body. No visual change. |
| #11 actual reach vs guidance | Paired local footprint/settlement pass | Q/E/R impact depth correction together with Q/E recall previews; F exact ±26 strip at two depths and airborne X-miss; I actual weak/strong/outer paint versus opening snapshot damage. Scope and numeric witnesses below. |
| #12 visual layering | Partial | Observed authored stage and ship layers and recorded exact draw sources; no visual acceptance for every pose matchup. |
| #13 role identity | Source/native evidence | Reusable booster recoveries, launch/recall, tiles shield/burst, specialist street scan and crowd-priority ship were separately exercised. |
| #14 feedback & audio | Native and DSP sampled | Nine role-specific effects measured distinct nonzero RMS in WebAudio, mute/unregistered controls were silent; live hit/feedback triggers inspected. No subjective human/audio device acceptance. |
| #16 authored hard CC | Zero eligible attacks | Q/E landing, R tile burst, F sweep and I landing use ordinary contact reaction / knockdown, not a documented bind, stun lock, or other dedicated control mechanic; release animation locks are not CC. I passes a stale stagger field not consumed by its hit path. No qualifying skill to tune and no ability added. |
| #17 solo utility | Native sampled | Self shield/recall mechanics work without ally; a same-side E fixture produced no friendly HP loss. |

Reproduction (loopback, no hosted automation): start two instances of tools/qa-local-static.cjs on the exact baseline and candidate. Use node --require ./tools/qa-loopback-browser.cjs, followed by tools/musk-wave1.cjs, tools/musk-wave1-basics.cjs, tools/musk-wave1-audio.cjs or tools/musk-rocket-confirm.cjs; the last takes baseline and candidate URLs. Existing tools/musk-ult-lock.js is the eight-case I regression.

## Candidate same-cast hit confirmation

- 24/24 native cases passed across A4 and charged heavy on exact baseline and candidate (PvP and PvE), with the same shot count, firing frame, target damage and first damage frame. At the fixture's first contact, A4 and charged heavy clean hits confirm at frame 6. Baseline PvP recovery ends at frame 30/38 in the ordinary whiff landing at t=-12; clean candidate exits directly to idle at the same frame. Block chip, shield, perfect-dodge invulnerability, marked reflection, older projectile hitting during a later action, and miss do not confirm.
- Corrected F render oracle waits for lazy body sprite and samples live native action frames. Q / E / R / F / I authored body bitmap rendered in both modes. F actually paints through t=0–12, with 26/74 draw calls including repeat draws and preserved live relay/sweep. Old specialist sampled only at already-finished t=13; the first expanded harness had not waited for the lazy base body. No visual runtime change. Do not call this full final acceptance.

- Passive HUD and real evidence: displayed Reusable Rockets in both modes and painted the live cooldown clocks on the same skill row. Native reductions Q 378 to 226, R 600 to 359 (PvE) / 610 to 365 (PvP), F 592 to 355 with real recall/return; E independent pending repeat and original landing confirmed by the established fixture, but the quick HUD trace's early E button was not accepted, so do not count its natural cooldown decay as a recovery.

## Footprint and E passive closeout

- A/B: 48 witness cases each (Q/E/R native impact damage kernel and exact Canvas paint; F live sweep tick; Q/E recall guide), plus Starship full native densest-crowd cast. Same target damage in every A/B case. In PvP the original three impact ellipses advertised Y half-radii 52.2/47.7/70.2 vs geometric 45/40.5/63; at Y+3 outside, alpha 29/29/29 and zero damage. Fixed alpha to 0/0/0. Recall guide outside similarly 29 to 0. Inside stays visible. PvE draw geometry and hit paths unchanged; horizontal body overlap unchanged. Actual target foot/ground projections were tested airborne z=100; they remain ground footprints, not purported hit volumes at model altitude.
- F strip: same +/-26 X contact interval/paint. Tested X=25 vs 27 from sweep center, at two legal depths and z=100 ground projection; no new defender lock or cast budget. Actual I: anchor x=120, chosen cluster x=660, reach 640. Weak alpha 14 / damage 16.38; strong alpha 50 / damage 28.98; outside alpha 0, with opening-edge/outside/late actual 8-case suite previously verified. Role art only; same mechanical data.
- E's accepted repeat on frame 20 after original slide and after action recovery: 411 to 246 ticks in PvE and PvP, visible native cooldown fraction 0.57343, emitted mk-armed and mk-catch, original spot retained. This supersedes the earlier too-early E repeat probe. Q/R/F exact reductions remain 378 to 226, 600 to 359 / 610 to 365, and 592 to 355 respectively. Native test module tools/musk-wave1-footprints.cjs accepts --expect-depth to require corrected outside pixels.
