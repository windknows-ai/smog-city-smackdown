# Lewis Hamilton: Wave 11 engineering evidence

- Clean cumulative local-only baseline: `c1f652c01812596145353a9b9d63d05d2bcbe353`, opt-in private 69-role lineup; default 51 unchanged. Canonical private material is from `067e96b315ab157b79a5f55ded0d24c9ff7da7b7`. Exact runtime: `1dfc0a7cd17c2ccca2f83216c45cc9411d497530` (includes `41db58426dd596ceef8a31672a335119c1184ecc`); only `heroes/racing-original.js` differs.
- I: only a successful route seal (>=45 units with the existing validator, or normal qualifying automatic seal) invokes a separate scoped title and author pose. The presenter alone has 12 simulation frames of existing scoped input pause, no opposing or ally anchor, no global hold or invulnerability; a real accepted attack at +5 changed HP 600 to 590 and interrupted normally. Tested representative opponent/ally both already holding direction and still moving through all 12 frames, including the frame on which Hamilton resumes. Release keeps its original length/max lifetime, charge, support rules, track and once-per-visitor reward. An already active authored stage can reject a second simultaneous scope; previous title/effect remain as fallback. PvE has no scope or PvP stop. The original opening pose and existing separate F cinematic are retained.
- F paints its existing 24-unit radius (full transverse width 48 in normalized coordinates, projection factor 1/1.54) as a low-alpha visual guide on the same path data used for rolling contact. This replaces only the formerly thin 2px centerline; the separately painted car and road FX stay. X/Y/Z geometry, start ticks, damage, and movement rules unchanged.
- Added a restrained radio-click for a clean Q/E/F HP hit, not frontal block chip, full shields, or spatial misses, and a separate audible seal cue after legal I success. No mechanics are driven by these cues. The new contact cue follows the existing network sound stream.

| Gate | Evidence |
|---|---|
| 1 Five working authored abilities | True localhost Room/WebRTC on physical keys Q/E/R/F/I, guest mirrored authoritative opponent HP loss 6.5/6.5/0/13/0; I ran a real two-press route. Non-training Solo role selected using original menu logic, then all five keys separately observed; Q/E/F hit a real spawned normal goblin for 4.55/4.55/9.1, R +8 energy, I route +8 health/+10 energy. As a fixture, E/R/F/I were explicitly unlocked; not a natural Solo campaign run. |
| 2 Separate F and I / clocks | F 35 cinematic wall-step checks with frozen world frame; released into existing 13 HP sweep and moving/outside targets avoid it. I short scope is the presenter only (age 0–11 stationary, +12 moves); both peers witnessed F cue, separate I release cue and live finish art. Four native I scenarios cover success, hit interruption, empty route, and no PvP stop in Solo. |
| 3 Cohesive original media | No art modified. Existing portrait/body/gait/assets from the approved private lineage; real loopback drew each Hamilton Q/E/R/F/I pose and art subjects separately, including car, pit, radio, finish, road, impact, and plaque. No substitute for authored media. |
| 4 Consistent body size | Browser source-alpha/destination scan with a 122 unit stance: visible stance height 119.33, Q 107.4, E 68.24 intentional kneel, R 107.74, F 105.35, I 113.73 reach. The increased reach in I comes from the extended arm, not model-scale inflation. Frames use one character, aligned sole; prior canonical report separately found E dual body count 33/27 to 0/0 after stability fix. No new body rescaling. |
| 5 Usefulness/position | 66 native Q/E/F profiles, both facings, PvP/ordinary PvE; clean near, depth/back/high-Z misses, shields, and PvP front guard retained. F can follow real steering from feet or active pit. R and I deliberately mark support geometry, not damage. |
| 6 Normal/heavy | Actual J/K native outcomes sampled in both modes: 1.95/3.51 PvP and 3.5/6.3 PvE in fixture. Existing Hamilton-specific wind-up/strike art actually drawn through both base attacks, original heavy timeline and physical button preserved. |
| 7 Passive | Actual Q ally absorption 7 barrier gives caster +3 energy; same consumption by caster in no-ally modes gives 7 barrier with no passive refund. Subsequent near-term repair consumes no second refund (existing 420f limit). Allied versus self checks run both in PvP and PvE. |
| 8 Interactions | PvP normal guard chips Q/E/F at 30% and no clean bespoke sound; full barrier no HP; high-Z/depth no HP. Existing Q suppresses repeat hits in the pass, E station triggers one enemy pulse, F hits each target once. Actual E repair enables later R reduction (10 -> 8.5). I replayed twice, one payout only. |
| 9 Budget match | Rank-I fixture at existing cooldowns Q450/E600/F840 frames; actual F spends 50 once, I spends 120 PvP/100 PvE; R straight +8; newly added I scope still pays/rewards once without numerical/table edits. All observed pre-existing legal skill values retained. |
| 10 Poses | Native actual rendered idle/Q/E/R/F/I samples, F live sequence distinct from I and recovery, active poses are replaced rather than permanently stuck. True paired captures F moving car separate from F body, I finish separate from I release pose. |
| 11 Honest footprint | Actual straight F from x420 through +/-184, four combinations of facing/depth: Y +/-15.45 hits 13, +/-15.70 misses. Transmitted Canvas stroke width 48 and y/x transform ratio .64935064 observed on both peers. Q uses its existing rolling guide, E station's one pulse uses its existing 53x37 elliptical placement; PvE and PvP high-Z fail. |
| 12 Layers / readability | Reviewed local actual pre-impact F screenshot: lane is a low-alpha floor footprint, moving car authored, Hamilton and defender readable above lane. The I route, endpoint, HUD and stamped name do not replace the fighter. Not a claim about real mobile displays. |
| 13 Identity | Existing Pit-wall Strategist: safety car and one-use shield, repair/pulse placement, radio subsequent reduction and player-drawn/personal relay support. Verstappen keeps his independent turn/retrace/replay kit unchanged. |
| 14 Audio / feedback | Real local linked: Q/E/F one Hamilton-specific clean cue each on both peers, I seal one different cue; R no fabricated hit cue. Native tested no hit sound for front guard chip, full protection, or misses. Web Audio analyzer observed nonzero distinct signals for contact (~.08) and seal (~.06). |
| 16 Dedicated controls | None authored for this role. Across all positive and defense profiles, 0 hard/root frames; ordinary hurt up to 10 and visual/actor holds above are not dedicated enemy controls. Existing E short repelling pulse is knockback, not 1.5 s hard CC. No new ability invented. |
| 17 Valid without allies | Q self shield; both E repair and pulse; R personal energy and post-repair protection; F independent actual HP damage; I self runs the road once for +6.4 HP/+10 EN PvP or +8/+10 PvE. With live ally, ally receives original benefits and caster +3 passive rather than changing support priority. |

#15 human play, physical hardware, WAN/browser visibility restoration for I, and formal release not represented. This is an isolated candidate, not production. Local captures and JSONs are saved on D by the runner team.

Example commands (first use the shared loopback mirror with the original localhost private roster and replace only relay URLs / ICE servers for local-only tests):

```powershell
$env:NODE_PATH='D:/Documents/smog-claude-tools/node_modules'
$env:TEMP='D:/Documents/smog-cdn-qa-temp'
$env:TMP=$env:TEMP
$env:RACE_SHOTS='D:/Documents/hamilton-wave11-shots'
$env:LH_BODY_SHOT="$env:RACE_SHOTS/hamilton-body-comparison.png"
$base='http://127.0.0.1:53988/'
$query=$base+'?newKits=private-eighteen-release'
node --require ./tools/qa-loopback-browser.cjs ./tools/hamilton-wave11-alpha.cjs $query
node --require ./tools/qa-loopback-browser.cjs ./tools/hamilton-wave11-contact.cjs $query
node --require ./tools/qa-loopback-browser.cjs ./tools/hamilton-wave11-scope.cjs $query
node --require ./tools/qa-loopback-browser.cjs ./tools/hamilton-wave11-edge.cjs $query
node --require ./tools/qa-loopback-browser.cjs ./tools/hamilton-wave11-linked.cjs $base
```
