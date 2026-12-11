# Lee Chong Wei — Wave 12 isolated evidence

Base: 83f4c310dea88b00ae10fb1e18b25eb2892ceba3. Loopback 53994, local relay 53767, default roster 51. No production/preview, campaign, other-role changes, or balance changes.

- Q/E/R guides now show actual elliptical radii 54/37, 61/41 and 55/37. E entry and F return circles use 34/25 and 40/32. F's first painted shuttle contacts on true +12 (not +18), with heal radius 66/46. F return 68/35, +11. Solo I return's real 40/31 shown; directed team I doesn't use a fake ellipse. Existing packed points/timer fields only; Lin unaffected.
- Defensive I watchdog inherited generic free immunity for 19f. Native candidate changes PvP watcher eligibility false to true and the same actual PvE 8-damage hit from 0 to 8 HP with inv=0; legitimate inv=6 still blocks in both modes. No enemy/global freeze, damage, or retargeting added to I.
- Existing pre-impact Lee heavy brace rendered at natural aspect. Separate racket swing/contact, heavy, guard, shield and skill sounds; no changes to attack tables. Q/E EN/ZH now mention valid solo self-effects.

| Gate | Evidence and limits |
|---|---|
| 1 | Q/E/R 5.2 each in duel; supporting recoveries distinct from Lin's offense. |
| 2 | Physical dual F local opening and separate mark return; standalone I watches and confirms without enemy freeze. PvE no global freeze. |
| 3 | Existing role-authored body, shuttle and trails retained; functional guides separate. |
| 4 | Actual basic sprite natural aspect checked; full baseline model-height and skin review not closed. |
| 5 | X/Y mark gate and PvE high flyer miss confirmed; full mirrored and edge matrix not closed. |
| 6 | Both-mode L1/L2/L3 and H damage, visible authored heavy brace. Dedicated light and heavy contact art not certified. |
| 7 | Q/E/R/F/I positive native results, including R shield8 and 10.4 Boss F. |
| 8 | Successful heal after depth shift adds four energy; throttle holds. |
| 9 | F costs 50 first press only, second requires valid position and recast; I spends 120 and must earn rescue. No actual costs adjusted. |
| 10 | All five role body animations and shuttle/trail drawn by both live clients. |
| 11 | Correct guide/timing metadata packed and native runtime ranges recorded; not every radius edge at every height. |
| 12 | Readable actual all-slot art on both Chromium peers, not independent human visual approval. |
| 13 | Return-and-rescue structure not Lin's timing-window smash; no human matchup. |
| 14 | Light/heavy, protected contacts and whiff emit tested distinct audio events. Real device playback not checked. |
| 15 | Human/device stability is untested and excluded from automation. |
| 16 | No dedicated enemy control; hit flinch is not 90f control. Boss protection unchanged. |
| 17 | No-ally Q self-heal, E self buff, R self shield, F self heal and damage and I true threshold rescue validated; native team healing retained. |

Rerun with Puppeteer Core on NODE_PATH: tools/lee-wave12-native.cjs, -pve.cjs, -guides.cjs, -basic.cjs, -linked.cjs. Actual linked: Q/E/R 5.2 each on both, F first zero damage then 10.4 and +4 self, I 109→93 real hit then legal return +9.6; preserved genuine dash/invulnerability.
