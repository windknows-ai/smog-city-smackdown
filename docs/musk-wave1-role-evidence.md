# Musk — Wave 1 exact 526f319 acceptance ledger

Canonical items #1–14, #16, #17 apply. #15 human accept/repeated physical-device play is explicitly excluded this wave, not declared passed. Tests must run with loopback-only transport and shared browser scheduling. Baseline source initially unchanged; exact role changes listed only after reproduction.

- Q Jetpack: airborne forward entry, natural touchdown explosion, per-launch recall attached to original landing, no ally required.
- E Falcon Rocket: forward projection and optional vertical lane trim (left/right face, controlled Up/Down), then persistent one-shot matching impact or recall landing. No ally required.
- R Heat Tiles: self shield/absorption, meaningful defensive benefit and recall detonation; actual defense is not teammate-dependent.
- F Starlink: full-street moving scan plus resource cost, recovery return in opposite current facing; local PvP ceremony not full-screen. Watch PvP 50 cost/20 cap, asymmetrical release vs I, avoid counting global/synthetic held frames as control.
- I Starship: opening eligibility, original crowd-weighted primary landing, weak hit on other eligible opponents, bespoke scene. Distinguish outside target, protection, late entry, PvE no global cinematic lock and slow motion; preserve original separate source.
- #16 source shape: no advertised crowd-control specialist move in Musk's five. Q/E/R knockdowns where allowed and F's generic hit flinch are not a role-owned control guarantee. I enemy knockdown/stagger differs by mode. Keep ordinary reaction vs real bind split; do not add a new control mechanic to hit a checkbox without explicit identified requirement.
- #3 verify the painted craft/tiles/character and procedural guide/light separation; not automatic pass just because art files exist.
- #6 requires dedicated stance and gait actually attributable to Musk, distinct from generic wobble or indexed pose. #7/#8 classify A4 and heavy actual hit/branch outcomes. #14 trace sound event and emitted WebAudio signal; do not claim subjective player listening.

## Loopback observations on exact 526f319

| Item | Result | Evidence and limits |
| --- | --- | --- |
| #1 five skills | Native mechanism sampled | Q landing / recovery, E booster / recovery, R self absorption / manual burst, F native sweep / return, I Starship; tested both modes and did not rely on ally. |
| #2 F / I | Native clock and lock sampled | F local cinematic, PvP F damage tick +32; I full bespoke cinema, two opening eligibility cases and protection/late/outside checks, landing +118 and recovery +18. PvE I landing approximately +151 with no PvP cue. |
| #3 authored art | Partial | Authored boost/exhaust/return/tiles/ship/stage actually painted; F body pose timing investigated separately. Functional scan guide is rendered as a precise boundary, not a substitute for authored vehicle art. |
| #4 body/proportion | Native sampled | 228 × 320 source, nominal SPR_H=122, physics 40 × 88 in either mode. Same art/foot anchor in both. |
| #5 reach/mobility | Partial | Native Q flight/triple-jump unchanged, E lane trim implemented, F street sweep and I edge/late lock tested; no claim of complete XYZ boundary coverage for all five. |
| #6 stance/gait | Native sampled | Authored Musk idle and distinct k0/k1/k2/k3 gait bitmaps actually painted in both modes. |
| #7 basic/heavy | Native sampled | A1–A3 do not launch; A4 launches exactly one rocket (10.164 PvE / 6.0984 PvP on unprotected fixture); charged heavy fires once (18.48 / 11.088). Original light plink geometry unchanged. |
| #8 hit-confirm/punish | Baseline defect found | Clean A4 rocket damages target but does not set native confirm, so PvP ground recovery treats it as a whiff. Candidate scoped to live same-cast rocket and actual unguarded, unshielded HP settlement. |
| #9 cost and budget | Native sampled | F 49 rejected, 50 deducted; PvP F sweep/return holds cap 20 on target; sampled I costs 80 PvE /100 PvP and 48.30/28.98 damage on equivalent targets. No full build-balance claim. |
| #10 action timing | Partial | Native cast and damage timing captured; F caster pose check distinct from the live sweep/return. No complete visual recovery proof. |
| #11 actual reach vs guidance | Partial | I opening-center/range edge/outside/late tests passed. F sweep guide width parameter matches 26-unit halfwidth in source; no complete physical-device visual-and-hit result. |
| #12 visual layering | Partial | Observed authored stage and ship layers and recorded exact draw sources; no visual acceptance for every pose matchup. |
| #13 role identity | Source/native evidence | Reusable booster recoveries, launch/recall, tiles shield/burst, specialist street scan and crowd-priority ship were separately exercised. |
| #14 feedback & audio | Native and DSP sampled | Nine role-specific effects measured distinct nonzero RMS in WebAudio, mute/unregistered controls were silent; live hit/feedback triggers inspected. No subjective human/audio device acceptance. |
| #16 authored hard CC | Not demonstrated | Generic hit flinch/knockdown and cinematic hold do not count. I's unused boss-only stagger argument is not evidence; no advertised stand-alone hard control was added. |
| #17 solo utility | Native sampled | Self shield/recall mechanics work without ally; a same-side E fixture produced no friendly HP loss. |

Reproduction (loopback, no hosted automation): start two instances of tools/qa-local-static.cjs on the exact baseline and candidate. Use node --require ./tools/qa-loopback-browser.cjs, followed by tools/musk-wave1.cjs, tools/musk-wave1-basics.cjs, tools/musk-wave1-audio.cjs or tools/musk-rocket-confirm.cjs; the last takes baseline and candidate URLs. Existing tools/musk-ult-lock.js is the eight-case I regression.

## Candidate same-cast hit confirmation

- 24/24 native cases passed across A4 and charged heavy on exact baseline and candidate (PvP and PvE), with the same shot count, firing frame, target damage and first damage frame. At the fixture's first contact, A4 and charged heavy clean hits confirm at frame 6. Baseline PvP recovery ends at frame 30/38 in the ordinary whiff landing at t=-12; clean candidate exits directly to idle at the same frame. Block chip, shield, perfect-dodge invulnerability, marked reflection, older projectile hitting during a later action, and miss do not confirm.
- F rendered frame check: cast t=0 through 12 in the PvE trace, linked cue in PvP training, and the F relay art/sweep present; decoded F pose bitmap was not drawn in observed frames. Existing F pose-only assertion also fails both modes on exact baseline. Keep art routing separate from the confirmed projectile recovery fix. Do not call this full final acceptance.
