# Lei Jun F: isolated two-second, half-range candidate

- Base is restored production source 67cb64f. This candidate was tested only against loopback, never deployed.
- Mi Ecosystem still summons all three original devices on the existing release frame. Each now lives exactly 120 simulation ticks (two seconds at 60 Hz), at every rank. Rank II formerly extended life to ten seconds; the explicit two-second cap supersedes that extension. The existing Lv.III multiplier, impact schedule, nominal 50 EN, and cooldown stay unchanged.
- The attack geometry is one half on both axes, including width padding: vacuum base 40→20 by 30→15, padding .30→.15; fan 300→150 by 60→30; speaker ellipse 120→60 by 54→27, padding .40→.20. Vacuum target acquisition is unchanged (not an attack range). Range warning art is driven by the same limits; the original device drawings remain. The fan still only moves PvE targets on the valid hit path and still does not move PvP fighters.
- Local Chromium A/B: 4 rank/mode life and cleanup cases, 36 independent horizontal/vertical attack boundary cases (12 former hits now miss; 12 still hit with identical per-hit damage; 12 miss on both), 16 exact Q/E/R/I combat comparisons, unchanged F/I visual cue lengths 49/99.
- Existing historical tools/leijun-performance.js expects an Ultimate world marker at a now-stale sample frame 56; that assertion already fails identically in 67cb64f and was not changed. The focused native A/B comparisons and three warning art bounds are the actual candidate gates.

## Wider PvP F-only timing audit — no global runtime change

- Current F freezes the whole native battle loop on the cinematic clock *before* the buffered cast enters simulation. Adding video-clock ticks only adds a freeze before the original release; it cannot create the specified 18 simulation frames of defender control. I (`ult`) remains unchanged, including opening locks, multi-stage resolution, and unlock.
- The following table is **observed first HP damage** in a stationary Chromium PvP training setup, not a proof of earliest theoretical hit, at center distances 65, 145 and 260. The gray cases (—) did not damage those fixtures: some need a triggered parry, target movement, recipient placement or additional objects. Continuing stationary statuses, projectile motion and input-dependent releases cannot generally predict actual first contact. Each run starts from G.frame=0 with the normal cast input buffer and an ordinary target. Cue wall-time is not counted.
- At least 17 fighters deal first HP damage before simulation frame 18 in this sample. A baseline-safe future design can add a separate PvP defender-only lock for late deterministic damage events, clamped at max(0, deterministic release minus 18). A cast with fewer than 18 frames would receive no additional lock, and literal 0.3 s remains impossible there without delaying its original hit. Apply no supplemental lock to buffs and unknown/conditional damage, cancel on interruptions and despawns, preserve native targeting, and validate simultaneous F/I, freeze gap, mixed clients, recall and staged outcomes explicitly before enabling. Do not use generic HK.at as a proxy for hit: Lei summons on frame 11 then attacks later; Bruce Lee starts a periodic hit series rather than a hit at the asset start. Do not widen an existing freeze to caster or teammates for this design.

| Role | F key | Damage frame at 65 | 145 | 260 | Existing cue (ticks) |
|---|---|---:|---:|---:|---:|
| ranger | rglance | 15 | 15 | 15 | 50 |
| musk | mklink | 39 | 44 | 51 | 48 |
| mrbeast | mblast | 128 | 128 | 128 | 48 |
| greta | grstrike | 53 | 60 | 70 | 46 |
| carney | cntax | 28 | 28 | — | 50 |
| leijun | ljeco | 30 | 30 | 90 | 49 |
| ronaldo | crbicycle | 13 | 13 | 13 | 52 |
| jackma | jmsesame | — | 70 | 70 | 51 |
| ponyma | pmall | 68 | 68 | 68 | 45 |
| trump | trfired | 66 | 66 | 66 | 43 |
| biden | bdbridge | 26 | 26 | 38 | 42 |
| newton | nwgrav | 21 | 21 | 21 | 49 |
| einstein | esrewind | — | — | — | 52 |
| darwin | dwselect | 13 | 13 | 13 | 53 |
| davinci | dvvitruv | 20 | 20 | — | 52 |
| picasso | pcguernica | 100 | 100 | 100 | 58 |
| curie | crburst | 11 | 11 | 11 | 47 |
| tesla | tpray | 31 | 31 | 31 | 50 |
| mozart | mzrequiem | 100 | 100 | 100 | 44 |
| shakespeare | skbe | — | 13 | — | 61 |
| brucelee | blfury | 11 | 11 | 11 | 63 |
| confucius | cfteach | — | — | — | 49 |
| mendeleev | mdreact | 13 | 13 | 13 | 54 |
| edison | edproto | — | 36 | 36 | 50 |
| bolt | btline | 9 | 12 | 16 | 49 |
| lincoln | lnaxe | 15 | 15 | 15 | 53 |
| earhart | msdribble | 13 | 13 | 13 | 49 |
| vangogh | vgvortex | 100 | 25 | 25 | 52 |
| turing | tuhalt | — | — | — | 49 |
| jobs | jbcut | 13 | 13 | 13 | 48 |
| gates | gtupdate | 130 | 130 | 130 | 53 |
| jensen | jhray | 9 | 9 | 9 | 47 |
| churchill | ccblood | 9 | 9 | — | 49 |
| yuan | ylharvest | 11 | — | — | 53 |
| washington | gwcannon | 57 | 62 | 70 | 51 |
| buffett | bfmarket | 17 | 17 | 17 | 49 |
| naiwa | fgcroak | 15 | 15 | 15 | 62 |
| qin | qiWall | — | — | — | 50 |
| yuanzhang | zyCamp | 50 | 50 | — | 55 |
| lubu | lbBreak | 40 | 40 | 40 | 43 |
| guanyu | gyGate | 35 | 35 | 35 | 56 |
| hawking | hawrad | 36 | 36 | 36 | 41 |
| wright | wrflight | 11 | 17 | 26 | 49 |
| altman | aldemo | 37 | 37 | 37 | 56 |
| oppenheimer | opnova | 43 | 43 | 43 | 53 |
| naruto | debutNarWind | 22 | 28 | 39 | 63 |
| gojo | debutGojoPurple | 39 | 39 | 39 | 49 |
| wukong | debutWuChange | 39 | 39 | 39 | 49 |
| zeus | debutZeusCircuit | 28 | 28 | 44 | 61 |
| odin | debutOdinSpear | 30 | 30 | 30 | 60 |
| mbappe | mbappFinish | 23 | 23 | 23 | 49 |

## Reproduce

Run tools/leijun-f-two-seconds.cjs from this candidate with a separate exact-base materialized worktree path and local Chromium/puppeteer-core. It intercepts all browser requests and resolves only loopback assets from those worktrees; other origins are aborted. Use --visual to include actual artwork loads and verify each half-range warning on Canvas in PvP and PvE. No running external relay or multiplayer playback required. This is not two-human/phone release acceptance.
