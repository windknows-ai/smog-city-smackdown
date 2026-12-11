# PvE 地下城：主题与怪物开发清单

当前工作区基线：`6c240ef`。本清单是扩展合同；不代表游戏已有下述内容。隔离开发，不改竞技、现有角色规则和正式服。

| 编号 | 主题 | 普通 / 精英 / 小 Boss / 大 Boss | 设计文件 | 素材 | 开发 | 测试 | 部署 | 验收 |
|---|---|---|---|---|---|---|---|---|
| C1-T01 | 地下净化站 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 9/20 独立待机图，另有部分动作 | 首个可玩样板与 B01 | seed 2 键盘通关通过 | 未部署 | 样板仍待完整验收 |
| C1-T02 | 变异森林 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C1-T03 | 废弃垃圾处理场 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C1-T04 | 废弃地铁站 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C1-T05 | 毒雾沼泽 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C1-T06 | 冰封研究站 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C1-T07 | 污染港口 | 8 / 6 / 4 / 2 | [第1章](dungeon-design/chapter-1.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T01 | 生化实验室 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T02 | 熔炉工厂 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T03 | 辐射晶洞 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T04 | 沉没都市 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T05 | 失控数据中心 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T06 | 地热熔岩区 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C2-T07 | 沙暴遗迹 | 8 / 6 / 4 / 2 | [第2章](dungeon-design/chapter-2.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T01 | 核污染核心 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T02 | 异形巢穴 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T03 | 虚空裂隙 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T04 | 机械母巢 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T05 | 时间崩坏区 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T06 | 终极感染区 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |
| C3-T07 | 轨道污染基地 | 8 / 6 / 4 / 2 | [第3章](dungeon-design/chapter-3.md) | 未开始 | 未开始 | 未测试 | 未部署 | 未验收 |

设计初稿已齐并校验编号、名称和 Boss 循环。总计：21 主题，168 普通、126 精英、84 小 Boss、42 大 Boss，共 420。每只怪以独立编号追踪，详见各章；素材、实装、测试、部署、验收后续分别记录，不以设计稿代替交付。

## 生成与战斗约束
- 每章抽一个主题，贯穿 x-1～x-5；四个小 Boss 无放回洗牌，大 Boss 从主题两只中抽一只。3-5 通关后进入 3-6 结算，不生成新的战斗楼层。
- 楼层合计 7～9 个可进入房间：初始和 Boss 各 1，普通 3～5，精英 1～2，商店/奖励各最多 1，x-3 至少有其一。先筛合法组合再抽样，不能独立抽各类数量后截断；概率保留未批准状态。结算/传送点不是额外免费房间。
- 每个主题具有独立地板、墙、门廊、装饰、障碍、机关、动效、光影、音景；AI 和碰撞底层可复用，怪物不能换皮交付。必经路线可走，门关闭时位移不能脱出，房间清理后能回访；Boss 最后一个战斗房，胜利后开启出口。
- 怪物血量比例 1 / 2.5 / 9 / 20 只作初稿。沿用讨论中的成长锚点：1-1 100/100%，1-5 200/140%，2-1 220/150%，2-5 420/210%，3-1 450/230%，3-5 700/400%。设计稿为 1-1 等效参考，绝不再乘历史成长叠加；机制扣血、盾、分阶段 HP 及实际必打伤害分列，需实测后决定正式数值。
- Boss 必须可用现有轻击、重击、走位与现有可用 G 交互解决，不强制高级技能或稀有道具；反制可读，循环有输出机会，避免无意义无敌。精英保留粉色头标，队伍生成需控制持续控制、治疗、同屏区域覆盖，避免随机死局。
- 按最新成长系统规格，先做局内成长架构和少量现有角色强化样板，再制作地下净化站。验收包含全 20 种怪和六个 Boss 实战（含两个关底分支）、迷宫可达与碰撞回归、常规技能/移除跳跃不退化、实际画面和正常速度录像；当前无新增实装或视频可验收。通过样板审查后才扩其余 20 主题。

## 参考分层
- [凉屋官方游戏页面](https://play.google.com/store/apps/details?id=com.ChillyRoom.DungeonShooter)确认参考游戏定位；[完整实战录像索引](https://www.youtube.com/watch?v=iyFKue-lF9E)用于逐场标记，[Boss Rush 实战录像索引](https://www.youtube.com/watch?v=eMpDgVkPBe0)用于交叉比对。
- [关卡资料](https://soul-knight.fandom.com/wiki/Levels)和[Boss 索引](https://soul-knight.fandom.com/wiki/Bosses)仅作玩家资料交叉核对，不当作实际视频观看证据；不使用参考作原始美术，不复刻 Boss 的整套攻击组合。见 [实战观察记录](dungeon-design/soul-knight-observations.md)：已逐场做画面采样，非每场完整连续播放。

## 掉落与经济
最终概率、数量、商品价值均未定。试作可以验证接口与动画，不能把临时开发目录写入正式余额与战利品。讨论稿见 [掉落与商店](dungeon-design/economy-discussion.md)。


### C1-T01 B01 keyboard-only candidate verification

- Gameplay commit `aea275a8471ceba6deda0b28dd87ec6e7a9d05b1`, seed 2, loopback opt-in `?soloDungeon=1&soloDungeonPurification=1&soloDungeonPurificationBoss=1&seed=2`. Served index and runtime SHA-256 matched the clean checkout. This dedicated preview uses the first biome's stage-5 layout and a fixed Boss choice; no new balancing or drop rule was activated.
- Real Chromium key input and passive game-state reads only. Wukong entered as normal, defeated both waves and offspring in the two required battle rooms, entered the Boss room through the door, broke both 28-HP valves, triggered the low-HP phase, and reduced the 502-HP core below zero. Fight 1 cleared at game frame 1530; fight 2 at 2678; Boss at 5115. Real drops brought credits from 35 to 57 and energy from 9 to 59 near the exit. The portal prompt appeared and G produced the completion state at frame 5251 with 0.2 HP. No planted damage, forced death, location write, or teleporter fixture.
- Reproduce with `node tools/solo-purification-natural.cjs` while serving the candidate on loopback port 54390. Set `SOLO_PUPPETEER` to a Puppeteer Core module path if it is not locally installed; `PURIFICATION_PREVIEW` and `CHROME_PATH` optionally override the local server and Chrome location. Browser timing and native drops can differ, so assertions check outcomes rather than exact frames or credit total.
- Scope: one isolated seed-2 route and one hero; no claim of full chapter replay, economy sign-off, other seeds, multiplayer, physical device, or production readiness.
- Optional-branch replay: `node tools/solo-purification-natural.cjs --optional`. Wukong opened the chest with G and collected 20 CR and 28 energy, cleared both elite waves and both waves of one regular room, then reached the shop via the registered corridor. The native first-aid offer charged 30 CR (57 to 27) and raised HP from 68.3984 to 132.0984; the committed receipt reported one heal of 63.7 HP. No forced spend or inventory changes. The first probe reached the correct offer but waited for the wrong test icon; corrected the harness to recognize native `aid` plus `buy`, not game code.
- Fresh replay using the repository harness also exited 0 without state writes, with Boss cleared at frame 5554 and G completion at 5720. Both valves were broken and phase 2 ran; credits were 41 to 59 and energy 4 to 54 near exit, with 38.2 HP remaining. Together this is two native successes on the same fixed seed; it does not broaden the seed or playable-theme coverage.

### C1-T01 N01 rendering slice
- The ordinary-room melee slot now displays the existing original Mud Scraper idle, windup and active assets. Distinct transparent crop pivots keep the tracks on the ground. The legacy Goblin's AI, timing, HP, collision, damage and drops remain unchanged; the designed sludge-clearing speed lane is not implemented.
- Repro: `node tools/solo-purification-n01.cjs`. Native Chromium walked into a room and observed original WebP draws at actual move, windup and attack states. Logged HP 28, damage 7, windup 22 and active 8 unchanged. Legacy Solo did not fetch these Purification assets. This is a local visual slice, not a full original creature, full theme, or production sign-off.


### Same-build Purification integration
- Gameplay checkpoint `44f13a1ac4103d7a838bc823c31b4425e868a4ec` on `prototype/purification-pilot-integrated`: combines `f775cc8` (N01), `de7c272` (animated exit), and `188f7c6` (C panel native Ultimate tiers). No automatic release. Verified loopback index, runtime, scene and overview SHA-256 against this checkout.
- On that checkpoint: portal motion drew locked / boot / charge / ready / idle / exit, with stable chassis and reduced-motion appearance; native input test opened the cleared portal with G. C native growth validated locked I, then native Tier II via QTE without spending a skill point; the C character overview, growth overview, overview+progression bridge, pure progression, and N01 three-pose checks passed. The portal test uses an assisted clear; growth and overview bridge tests seed selected fixtures. The C/Escape, growth overview, and overview+progression commands take the explicit integrated loopback URL; their historic defaults point at older builds and are not valid integration evidence.
- Same-build seed-2 main and optional routes passed with native keyboard and no gameplay state writes. Main: cleared both battle rooms and B01 (both valves, second phase), collected rewards (43 to 65 CR, 50 to 100 EN), pressed G and finished at frame 5105 with 93.8 HP. The first automated attempt died inside the Boss telegraphs; only the harness was adjusted to respond to the real warning rectangles, with the exact same running game code. Optional: chest, both elite waves and a regular room cleared; shop medkit charged 63 to 33 CR and healed 108.216 to 140 HP, with a committed +31.784 receipt.
- Repro: `node tools/solo-purification-natural.cjs [--optional]` with `PURIFICATION_PREVIEW` set to the loopback port hosting the integrated checkout. No wider chapter, alternative seeds, economy, multiplayer, or physical-device acceptance is implied.

### HQ/Solo first-release compatibility candidate
- Independent compatibility branch from `de9a72a`; preserves HQ navigation ownership, native roster picker and legacy entry behavior. The perfect dodge, 3-5 equipment floors and Golem cues were ported from the isolated Solo candidate. Its standalone test runs do not prove this combined build.
- Exactly 12 HP from a qualifying dungeon perfect dodge, capped at max with native event repeat protection. No new ordinary dodge healing. The earned 3-5 kit floors the native equipment/legacy damage multiplier at 230% and opening class max HP at 250%, without free refill or double stacking. Existing prices, monster stats and PvP rules are unchanged.
- Combined candidate `94ef46c`: Chrome native HQ walk→X→focused Enter→native picker→Tesla 1-1 world passed, along with cancel/continue, returning to the exact HQ station coordinates, relaunch and separate assisted defeat/retry. Independently clicked Classic Solo from HQ, selected a fighter with Enter and verified the real run did not activate top-down dungeon, Golem cue replacement or final kit. Native hit-resolver healing and bilingual Golem cue checks passed. All 15 real G transition interactions, final equipment payout/direct-damage measurement and 3-6 terminal passed in a separate fixture-assisted campaign; they are not a natural 15-floor victory. Nothing was deployed.
- Same repaired standalone gameplay, run v4 with QA-only pillar workaround: native Wukong cleared seed-2 1-1, including all three ordinary rooms, elite, chest, earned vest, native medkit purchase and mini-boss; actual G arrived 1-2 at 115.64/140 HP, 99.30 EN, 120 CR. Earlier v3 stopped in the first floor because the bot's QA movement routine refused a safe sidestep at a tank; the later v4 cleared that room with normal inputs, with no collision code change. A separate non-fixture run of the exact HQ compatibility candidate has cleared chest and one ordinary room so far; a continuous 15-floor win remains unverified.
- Exact combined-build staged-entry replay: seed-2 Wukong used the kit received via native 3-4 portal. The previous 14 floors and HP/50 EN were explicitly staged before entering 3-5; thereafter no state writes. Normal keys defeated the full 350-HP Golem through phase two, cleared and opened room, then real G reached the 3-6 completion view at frame 4100 (247.5/313 HP, 59 EN, 24 CR). Chrome exited 0 with no uncaught page errors. Separate natural campaigns are still playing; not an uninterrupted proof.
- Exact combined build, separate unassisted seed-2 run: native keys from a fresh Wukong picker cleared all three ordinary rooms, elite, chest, obtained the native vest, bought the aid kit, beat the 1-1 mini-boss, and pressed actual G into 1-2 (119.30/140 HP, 65.03 EN, 133 CR). No positions/combat/progression fixtures. By comparison the still-running standalone build also cleared the 1-2 side rooms and bought the existing E upgrade with ordinary earned credits (rank 1→2, 82 CR left). The test inputs are browser automation, not human playtest evidence.
- Exact combined build's same unassisted seed-2 Wukong run also cleared all 1-2 side combat rooms, bought E level II, defeated the full 1-2 mini-Boss and then pressed G into 1-3 with 3.07072/140 HP, 77.668 EN, 112 CR, vest I and E level II preserved. It subsequently cleared the first 1-3 ordinary room with its 3.07 HP intact. Prior standalone tester waypoint timeouts did not reproduce as a hard gameplay blocker on this combined run. Still no 1-3 through 3-5 continuous win proven.
- Same run's eventual result: normal defeat in 1-3 elite combat at frame 31842 (entered stage on 3.07 HP, cleared first ordinary room and opened the chest before the defeat; 139 CR, no script exception before defeat). The seed-2 shop sits behind the elite cut vertex (`start → elite-1 → shop`), so credits alone could not buy healing before that required fight. This is a demonstrated survival/routing outcome, not a diagnosed crash or collision lock. Further clean input runs try safer mini-Boss evasion and route choices without changing health, combat or economy rules.

### Separate Solo doorway-lock correction (not on accepted rollback)
- On accepted `0925bd1`, raw arrow keys moved from seed-2 1-1 chest via a legal outer strip of the only connecting elite room straight to the boss: elite visited but never engaged or cleared. No movement or state injection. This is an encounter trigger bypass, not traversal through an already closed door or solid wall.
- New candidate uses the existing 11-unit player radius: must be fully inside a combat room and not overlap any of its hypothetical closed door slabs before triggering. Sideways movement away from a doorway now engages even below the old 46-unit inset. No geometry, AI, damage, reward, PvP, or accepted baseline changes.
- `tools/solo-room-threshold-native.cjs` passed with native keyboard/browser: prior side shortcut now closes both elite doors, neighboring chest and approaching corridor remain unsealed, standing in the doorway slab does not trigger, and four directional approach seeds (0 east, 1 west, 5 south, 6 north) engaged after passing beyond the slab and rejected actual retreat across the closed door. Native normal exit and separate uninterrupted play runs tracked individually.
- Normal exit on fixed branch, fresh unassisted Wukong: naturally fought/cleared 1-1 elite and mini, then walked out and used G into 1-2, preserving 96.9 HP / 102 EN / 48 CR. Next cleared the 1-2 elite and adjacent ordinary room (gates reopened and corridor passage worked), reached the 220-HP mini-Boss, then legitimately lost in combat with the mini at 116 HP. Not a softlock or a successful 1-2 clear. A separate full intended-routes replay stays live.
- Static locked-gate/geometry suite also passed 15,000 biome floors and 60 radius-17 physical flood / closed-gate pairs. Fixed candidate v7 took the same shortest natural route that previously skipped the 1-1 elite, now fought and cleared that elite and boss, then used native G into 1-2 at 116.30/125 HP, 83.62 EN, 61 CR. No injected state. Retained original candidate v5 (separate pre-fix runtime) cleared all required 1-3 rooms and boss, legitimately carried E II and vest I into 1-4 at 60.79/140 HP, 77.92 EN, 212 CR. This latter run explicitly cleared its elites; exploratory pre-fix critical route v6 that skipped one is excluded from intended-route evidence. A complete 15-floor natural run remains pending.
- Fixed build native v7 later defeated the full 1-2 mini-Boss and pressed G into 1-3 at 84.2512/140 HP, 54.404 EN, 113 CR with vest I legitimately earned. Both 1-1 and 1-2 required elites engaged and cleared; no state/loot/position fixtures. The timings used ordinary dodge and attacks rather than unapproved stat relief. v7 remains in progress beyond this gate.
- Fixed-build v7 also naturally cleared 1-3 and reached 1-4. It fought the required elite and ordinary room on the chosen path, claimed chest/medkit/skill scroll by normal interactions, bought E II with earned credits, defeated the mini-Boss, and took G into 1-4 at 106.1336/140 HP, 69.328 EN, 41 CR, vest I and E II. Optional rooms outside the chosen route were not counted as cleared, and the original accepted build and production were untouched.
- Same fixed v7 unassisted run cleared all five Chapter 1 stages consecutively. At 1-5 it entered the real pressure encounter with the 502-HP core and both 28-HP valves; both valves broke, phase two played, the room cleared at frame 34049, and ordinary walk/G entered 2-1 at 120.992/140 HP, 91.664 EN, 144 CR, vest I and E II. No state injection, no encounter bypass, and no browser errors through the native transition. Chapter 2 continues in the same live run; no full-campaign completion or deployment claimed.
