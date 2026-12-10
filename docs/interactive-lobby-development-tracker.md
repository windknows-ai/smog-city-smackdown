# Smog City 可交互英雄基地开发清单

隔离基线：`24f0426`；独立分支 `prototype/interactive-hero-lobby`。当前是开发记录，不是可玩交付。默认保留旧菜单；入口待独立样板验收再讨论切换。既有战斗、成长、资源和多人协议不重做。

## 参考和本项目方案

[凉屋联机官方说明](https://soulknight.chillyroom.com/et/article/base/7)展示邀请、进大厅准备和通过传送门开始；[凉屋实际大厅控制台视频](https://www.youtube.com/watch?v=8Q6CBpajeKg)是软件内走到设备并进入玩法的第一手录像参考；[客厅及设施索引](https://soul-knight.fandom.com/wiki/Living_Room)仅供辅助核对。参考的是行走到设施、准备再进任务的逻辑，不使用原游戏美术或布局。

采用一个明亮的地下净化总部：出生点靠中央前台，英雄档案和科研分居两翼，任务门、竞技终端与联机终端能快速分辨，训练隔开做安全测试。所有常用服务可经 Esc 快捷进入。大厅 X 交互、L 万向冲刺；地下城 G 保留。保存最后角色和回到场景的合法落点；不改变现有竞技场视角和判定。

| 区域／任务 | 交互与实际系统 | 美术与动画 | 开发 | 实测 | 部署／验收 |
|---|---|---|---|---|---|
| 出生与基础移动 | 历史角色／合法位置恢复，WASD/方向、L 冲刺，墙和家具碰撞 | 原角色 Sprites、脚步、镜头和入场 | 推进中 | 待测 | 未部署／未验 |
| 英雄殿堂 | 旧三列选人、英雄信息、属性克制、技能数据，人数读实际阵容 | 展示屏、设备、少量待机角色、换角过渡 | 推进中 | 待测 | 未部署／未验 |
| 净化任务门 | 复用现有 PvE 局前选择／场景再返回；最终接独立 15 关成长版本 | 门体、机械启动、聚能和出入动画 | 当前入口接入；完整流程依赖后续 | 待测 | 未部署／未验 |
| PvP 竞技终端 | 复用房间及现有 FFA、2v2、换人等模式；PvE 成长不传入 | 模拟舱或竞技门、屏幕状态 | 旧入口接入推进中 | 待测 | 未部署／未验 |
| 联机接待 | 建房／加入、代码、成员、准备、离开复用原协议；大厅走动同步独立验证 | 通讯装置、接待 NPC | 旧入口接入；实体多人待测 | 待测 | 未部署／未验 |
| 训练区域 | 安全区普攻／部分技能、实际段数及 DPS；完整训练场保留原功能 | 实体训练人偶、障碍、仪表 | 训练入口接入；大厅内局部训练待做 | 待测 | 未部署／未验 |
| 种子研究中心 | 复用原种子仓库，不改永久成长经济 | 培养舱、植物、科研终端和 NPC | 旧入口接入；素材待验 | 待测 | 未部署／未验 |
| 怪物档案与遗物收藏 | 只展示真正实装及玩家已解锁记录；未发现剪影，收藏不跨局装备 | 分层档案机、经批准图标和解锁动效 | 等实装目录；不能用设计中的 420 项充数 | 待测 | 未部署／未验 |
| 设置与教学 | 原设置、H 教程；按模式显示真实操作，例如地下城无普跳、无 U | 服务台、教学 NPC、实际交互音 | 旧入口接入；教程与 NPC 待验 | 待测 | 未部署／未验 |
| 全局交互、声音与性能 | 最近可达设施优先；鼠标、触屏、淡入退场及快捷菜单 | 原创离散地板、墙、遮挡层、灯和动效；不预载 420 怪 | 开发中 | 待测 | 未部署／未验 |

交付门槛：同一提交的正常速录像展示大厅、换角、英雄详情、训练、房间建／加、PvE 入场和回大厅；分开标注单机、真实双端或四端、触屏模拟和真机。测试入口、回退和已知缺口明确，样板未通过前不改默认正式入口，也不给装饰门、假图鉴或测试素材标“可用”。

### D30: Walkable Hero HQ native slice
- Code `104e2c6`, original 18-art module `53defbf`, input/room guard `1ef0ffa`; exact clean `1ef0ffa` passed native Chromium with optional online route. Actual tested: X proximity / mouse, normalized diagonal L and wall boundaries, H, real 51-roster change and reload persistence, Settings/Vault/Training, Solo selector, real PvP host and second profile entering the room code, connected-dungeon entry and exact hub-position return, desktop and 390×844 simulated touch.
- Evidence: `tools/interactive-lobby.cjs`, lobby desktop/touch captures, and a 25-second 1x partial recording (hero selection, dummy combat, portal chooser; not proof of every route). Archive and relic intake are not complete; actual PvP match, multiple avatars roaming in the hub, true co-op, full 15-floor integration, final animation/audio and actual phone remain open. No deployment.

### D32: Real monster archive and collection receipts
- Opt-in `3e64e3f`: the archive lists only six actual monsters from this lobby branch's current dungeon preview, unknown until native encounter. Spawn and actual defeat counted separately. Collection records committed pickup/shop receipts, not opening a chest or failed checkout; no automatic gear on a new run.
- Real Chromium proved encounter/reveal and hit/defeat, delayed energy pickup, failed checkout exclusion, successful heal receipt, safe route back, and mobile emulation. Separate two-profile test hosted and joined the existing native room. Full match and shared lobby roaming, 420/15-stage connection, device and final acceptance remain open. No deployment.

### D33: Seed Institute uses the native Seed Vault

- Walk to the Seed Institute and press X (or use its shortcut); the Chinese/English station panel shows the live existing wallet and opens the original vault. The panel explicitly distinguishes classic persistent vault upgrades from the isolated connected-dungeon preview. No new currency, drop rules, save store, or upgrade prices.
- Chromium proved ordinary movement to station, X nearby access, 0-seed purchase rejection, and the same HQ position on Escape. An existing classic 2-5 boss encounter was staged for speed (stage, positions, and enemy health only); real J attacks cleared it and the unmodified reward pipeline posted 4 seeds. The original Digit3 purchase spent 4 seeds on Seed Money I, persisted after reload, and gave 15 credits only on a fresh classic run.
- Separately, native connected-dungeon start retained the requested map generation seed 2, started with 0 credits, and returned to HQ without touching the vault rank. Existing HQ route, monster discovery, settled collection, and simulated mobile regression passed. Evidence: `tools/hq-seed-institute.cjs`, native boss receipt, station balance, native purchase, and isolated preview captures. The 2-5 fixture is not a natural whole-stage clear; no real-device or public deployment.

### First Solo release preparation: HQ navigation and safe return

- The north Purification Portal opens the real solo dungeon with an explicit primary button and keeps classic Solo as a separate route. Arena creates an existing PvP room; Communications receives room codes and creates only existing legacy co-op rooms. The new dungeon is explicitly single-player. No multiplayer protocol, art, balance, or dungeon runtime changes.
- Returning while a Solo run is active pauses only that run and offers Continue or End Run and Return; no promise that run state is saved. Before hero selection, Return is visible and immediate. Backing out or ending restores the exact legal HQ position.
- Native Chromium, with no position fixture or fixed seed, walked east around the hero console and north to the portal, pressed X and Enter, played Tesla at the normal dungeon start, cancelled return and successfully moved in the unchanged run, ended it, restored X868.6/Y230.8, re-entered, and returned before selecting. Measured no JS errors. Captures include Arena, Communications, physical portal menu, and exit confirmation. Run `node tools/hq-first-release-navigation.cjs http://127.0.0.1:54419/?interactiveLobby=1`.
- This branch preserves the working existing Solo preview. The fixed three-theme campaign is developed independently and is not linked from this gate until its runtime integration is verified. No production deployment, true-device or new multiplayer certification.

## HQ → first-release Solo campaign integration candidate

- Windows-only local preview: `http://127.0.0.1:54422/?interactiveLobby=1&hqCampaignPreview=1`. From the HQ, walk to the north Solo portal using WASD, press X then Enter, and choose a hero. The candidate uses the verified three selected themes; no fixed seed is injected. The same HQ URL without the preview flag keeps the earlier sample route.
- Chromium verified the native walk, launch, 1-1 movement, pause/cancel on return, confirm/restore exact HQ position, and return before starting. A controlled loss fixture verified the actual results buttons for retry and return to HQ. No JavaScript errors. Existing HQ mode separation and native first-release navigation also passed. Exact title/asset regression for the fixed three themes passed separately.
- Test tree only; no aesthetic worktree changes, official deployment, clean full human clear, or mobile-device acceptance.
- The 15 native G portal transitions and the 3-6 results to HQ button passed in Chromium with seeded boss/position fixtures; run identity, build carry and locked-portal behavior stayed intact. The in-run return shortcut is hidden when campaign results supply their own direct Return to HQ.
- Opt-in fixed Solo campaign picker now uses the exact 51 existing roster entries, project portraits and existing name localization. Standalone/older Solo sample keeps its original two choices. Chromium proved native 1-1 launch, physical movement, Q cooldown and native failure retry/return (defeat fixture only) for Eco Ranger, Musk, Picasso, Einstein, Wukong, Tesla, Gojo, Bolt, Lu Bu and Oppenheimer. This verifies launch/control and results only, not a five-skill audit or balance certification.
- Follow-up `tools/solo-campaign-existing-roster.cjs --all`: 51/51 native 1-1 launches and Q cooldown signals, all 51 original portraits decode, final run zero page or hero-script request errors. A prior heavy reload sweep recorded two transient missing Greta/Trump globals; both source files returned HTTP 200, parsed normally, and passed targeted rerun and dependency assertions on the full serial rerun. No combat script changes were made. 390 px Chromium touch emulation selected the last fighter without horizontal overflow; real mobile devices remain untested.
