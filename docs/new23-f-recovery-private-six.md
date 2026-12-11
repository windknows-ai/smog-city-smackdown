# Private six: F recovery experiment

Candidate only, parent e36fc43; not rolled out or merged. Only the six compatible opt-in roles get the shortened first-cast lock. Ordinary post-release recovery is reduced by at least 75%; existing real F releases, cooldown, energy, cinematic and independent effect logic are not edited. Legacy timing is also not edited in this worktree; the old-51 candidate is a separate 4da4be4.

| Role | Measured before → after trailing frames (PvE I and PvP I) | Active anchor |
|---|---:|---|
| Captain America | 19 → 4 | Frame 12 commits locked slash line |
| Iron Man | 24 → 6 | Frame 10 schedules fixed endpoint beam; later impact is independent |
| Doctor Strange | 18 → 4 | Frame 8 schedules fixed gate-to-gate fold; later impact is independent |
| Harry Potter | 16 → 4 | Frame 7 opens the marker; custom confirm has no generic cast lock and is unchanged |
| Dumbledore | 19 → 4 | Frame 8 commits the line; independently recurring firebird heals/hits |
| Luffy | 12 → 3 | Frame 4 opens anchor; optional native recall is left unchanged because directional reel is still moving for 11 cast-token-dependent ticks |

tools/nw-f-recovery-ab.cjs uses real browser inputs on the exact existing opt-in port and verifies 12 before/after cases, matching damage in each fixture, the F cost/cooldown, local hold length, and 51 roles available by default/outside loopback. The script does not alter any game flags or build settings beyond local runtime test setup. Existing native training suites for Iron Man, Strange, Harry, and Dumbledore additionally exercise broader PvP/PvE, terminal and absence conditions. These are runtime checks, not art completion or approval.

## Other 17: source-only handoff, not tested or modified here

| Role | Source baseline | Boundary to preserve |
|---|---|---|
| The Rock | c4381e7 | rkDrop t12 real impact; heat on hit advances caster t by 4, so measure normal/hot separately |
| Schwarzenegger | d8d5857 | arLift t13 independently running stage wave, including enhanced follow-through |
| Neymar | 8ec894e | fbFeint cancel accepts another F during t3–10; committed shot t11 |
| Haaland | 8ec894e | fbFar t4 launches pass, subsequent intercept window is not trailing lock |
| Lin Dan | ed16e0a | first F t5 generates independent 14-effect-frame shot, boosted upward motion continues; measure real airborne input |
| Lee Chong Wei | ed16e0a | first F t4 creates marked landing, 12-frame arrival and 192-frame window; independent recall uses original cap |
| Verstappen | 6883408 | rcLock real movement/hits continue t6–19 |
| Hamilton | 6883408 | rcRain t7 commits an independent route and marks; no need to lock until route expires |
| Kobe | 3dcd647 | starts t3, shot at effect t13 uses same cast state/token (caster t15); keep brake steps and release pose |
| Light Yagami | abb0ea7 | t5 consumes page and schedules independent F hit at effect t16 |
| Gilgamesh | e8d10fc | t5 commits recall of farthest weapon, independent t1–22 sweep; don't remove remaining weapon |
| Thor | 1c52171 | t5 commits independent slam or hammer flight, separate hit/catch travel (effect t11/t18) |
| Homelander | 4d9f39a | hlVent t2 sets source; native damage callback at caster t14 |
| Lao Jun | 004889b | t4 commits independent line; support scans effect t11–28, hit t14, no change to heat/aid |
| Zhuge Liang | a0ca7b8 | wind branch can delay native release t18–26; release normalizes caster clock to at least 25, derive tail from that actual value |
| Mike Tyson | 6bebc87 | txShift t3 aim, actual t8 punch callback |
| Saitama | 6bebc87 | saAir t5 commits both short and long geometry probes |

The remaining commits are separate and some overlap candidate engine adapters. No single-tree result or final 23-character delivery is implied.
