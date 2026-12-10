# Wave 1: MrBeast, private evidence (526f319 base)

All changes are role-local. No deployment, legacy-player behavior outside MrBeast, PvE balance, roster, or campaign entry changes. The named freeze expiration is consumed only by fighters who received Mystery Box's PvP ice. Existing PvP hurt duration halves ordinary stun; 180 raw starts 90 real frames, and a separate expiry prevents an ordinary follow-up overwriting the owner-specific stun early. Exclusion guards preserve escape/invulnerability at contact. PvE ice remains 120 frames. R and I art draws use the same existing gameplay anchors. New world art does not change damage geometries.

**Runs**: `tools/mrbeast-51.js` (15 cast rows, all three Mystery Box outcomes in both modes, nine native shots); `tools/mrbeast-wave1-focused.cjs` (actual game simulation, primary/secondary attacks, passive function, self heal, Solo entry, ice overwrite); `tools/mrbeast-wave1-linked.cjs` (physical guest Q/E/R/F/I in two actual local Chrome contexts using `tools/cdn-local-relay.cjs`; no external requests). Raw logs/screens/JSON: `Dot-QA/mrbeast-wave1-20261210/`. Deterministic fixtures seed actor positions/resources and random outcomes; they do not substitute gameplay handlers. Played-room observations are on Odin, not maximum damage against every matchup.

| # | Status | Evidence or remaining work |
|---|---|---|
| 1 | Verified scoped | Q bills/3.5 linked damage, E random outcomes both modes, R active recovery/healing, F delayed solo zone, I nine PvE pulses and actual linked damage. All five physically used on a linked guest. |
| 2 | Verified scoped | Both peers showed F cue 1 then I cue 2; battle frame held in each; linked damage afterward. F preview local and I has distinct painted set + acting; no PvE cue. |
| 3 | Verified scoped | Replaced dominant procedural Q bills, E prize crate/outcomes, R planters, F contact and I cash/studio materials with aspect-preserving original-reference painting. All 8 transparent WebPs have zero opaque boundary pixels. Both linked Canvas render real bitmaps. Functional guidance/timers, typography and lens highlights remain code. |
| 4 | Partial | Existing body anchor/scale preserved; compare gameplay screenshots with stock base poses. No exhaustive camera/motion comparison against all classes. |
| 5 | Partial | Exact F ellipse from legacy native fixture and linked centered F/I contact. No exhaustive diagonal/jump/counterplay grid. |
| 6 | Verified scoped | Nine distinct frame captures; linked fights both show respective F buzzer and I authored studio, no changes to hold timings. |
| 7 | Partial | Passive multiplier actual callable 1.05 at five PvP / ten PvE combo; code says unblocked PvP hit resets. Did not play a complete natural combo/reset scenario here. |
| 8 | Partial | Native physical/step attack results PvP L/H 2.2/3.159, PvE 4.5/8.1. Full follow-up, guard, chains and aerial attacks not exhaustively verified. |
| 9 | Partial | F 50 energy and once-only delayed settlement; PvP Q 3.5; PvE I 33.696 in fixed fixture. All five have cast/HP evidence but no complete balance/utility matrix across layouts. |
| 10 | Partial | Legacy tick/cast pose samples and F warning/impact in nine frames; no all-slot frame-count spec vs expected timings. |
| 11 | Partial | F real anchored ellipse and hit timing verified; no all-skill edge/height comparison. |
| 12 | Verified scoped | Key F and I have distinct staging, kit sprites and hit art. Nine captured examples and two-peer drawImage proof; no universal readability claim. |
| 13 | Partial | Native play demonstrates hybrid healer/damage (own bills/trees heal, offense and mobility distinct); not compared across same-role roster with human play. |
| 14 | Partial | Actual call timings confirmed for nine MrBeast SFX IDs, including heal-bill, ice and F charge/settlement; no human hearing or full guard/whiff/volume acceptance. |
| 15 | Not run | Human cross-device/WAN play excluded. |
| 16 | Verified scoped | Onset at simulation frame 32, PvP expiration 90 ticks later; target remained in hurt through tick 89 even after ordinary hit at +20. Dual Chrome observed status at 88 ticks remaining. PvE stayed 120. Does not count automatic hit flinch, stagger, or cut-in lock. |
| 17 | Verified scoped | Self pickup/healing from Q and R measured in one-fighter training for both modes (2.08 PvP and 5.2 PvE in sample); E/F/I have opponent or item paths without teammate. Real solo campaign entry loaded MrBeast, non-PvP, in play; full campaign progression not exercised. |

