# Biden Wave 3 role review

Isolation: based on cumulative Wave 2 88d2748; standard #15 (human match) excluded. No formal deployment, real phone or WAN measurement.

| Gate | Evidence |
|---|---|
| 1 five usable distinct skills | Physical keyboard guest on Q/E/R/F/I, plus all five at PvE I and III and native PvP I. Rail carry, ground ice, guard/heal trade, timed bridge, two-pass rail are distinct. |
| 2 F/I clock and release | Same F and I cue IDs on two clients; frozen combat time during preview. Local F lever and separate I terminal release rendered. PvE never enters PvP global time stop. |
| 3 consistent art | New transparent basic poses directly reference actual approved Biden idle/weapons/windup. Existing armor, station, train, cone and bridge artwork preserved; technical bounds only aid legibility. |
| 4 body size | Existing 122px normalized idle mapping retained. New poses have actual planted foot anchor and same anatomy; native Canvas one painted body through active attack. |
| 5 usable range | Actual Q carry, E left/right, high Z, depth, F true ellipse and full front/rear I coverage checked. Evade, shield, frontal guard retain counterplay. |
| 6 dedicated basics | Actual J1/J2/J3 use new planted staff jab/backhand/reset poses, maintaining normal melee. K tap and held charge use the existing extended heavy sprite with no body echo. Measured damage and named effect sounds. |
| 7 passive value | Both modes low-HP before/after +30% native damage and +50% gain. PvE revives to 38/150 HP first fatal strike and first strike next wave; existing independent Second Wind does not count as a second passive trigger. No PvP revival. |
| 8 supported chain | Actual keyboard E→Q across PvE/PvP: cone roots at placement, then train both carries and lands one existing damage hit. No special cancel, setup required. R gives a useful defensive alternative. |
| 9 costs and outputs | PvE I/III and PvP I five-slot suite measured first hit, cost and cooldown. No timer/damage edits beyond Bill status conditions; Q clean damage unchanged (PvP 4.32432 / PvE 7.2 representative). |
| 10 action complete | Actual board/throw/brace/lever/dispatch actions, contact, in-game staged recovery and U forward/return captured. Critically, no second actor portrait/copy on redesigned J/K contact. |
| 11 visually truthful | Native X/Y inside/outside of Q/E/F. Q now misses opponents genuinely above the rail. U world floor bounds remain visible across depth with zero bleed outside the collision width. |
| 12 layer order | Native Canvas floor pads behind enemy, foreground props before labels; F local background outside the affected footprint unchanged. |
| 13 role identity | Biden's own movement/carry, durable ice and successful self-heal differ from stationary Trump pressure and repeating Washington troop orders. |
| 14 audio/feedback | Measured 12 role DSP peaks, waveform >0.0005; contact and self-brace traces pass. Actual new J/K use different authored sounds while existing stage cues remain. |
| 16 control min | Q/ordinary E native bilateral actual duration 90 frames (versus E 18, PvE basic E 30 before). Guard/barrier are not captured by Q; PvP invulnerable movement can cross E without being pinned. PvE Rank III ordinary damaging follow-up does not terminate advertised freeze early. Existing boss pin 18 and frost 42 verified as original resistance. |
| 17 solo value | Five native Solo/PvP single-opponent casts; R no-ally healing and 40% mitigation measured. No teammate required to use any route. |

Test: use local static mirror and relay (no external traffic), tools/biden-wave3-control.cjs, tools/biden-wave3-basics.cjs, tools/biden-wave3-comeback.cjs, tools/biden-51.js --online and tools/biden-ult-bounded-release.js. Machine evidence covers representative gates, not every combination or subjective human win-rate.
