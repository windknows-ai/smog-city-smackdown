# PvE / Solo 最终交付 — Claude 候选（2026-12-10）

**状态：只在本地。没有推送、没有部署、没有改正式开关。**

## 候选分支

- 分支 `feat/claude-pve-69`（worktree `D:/Documents/smog-claude-69`）
- 提交顺序：
  - `97eb71a` 战役 + 大厅 v4 基线
  - `dbde302` cherry-pick 自 db534c5 的房间/奖励合同
  - `424a47f` 刷怪循环加保护
  - `e43ddf2` 合入 New18 基线 `067e96b`
  - `9bfa1bc` 精英按波平摊，修两个过期测试
- 包含线上 `cbfe48c`。69 名英雄（老 51 + New18）。New18 仍只在 `127.0.0.1:53967` 加 `?newKits=private-eighteen-release` 时启用，和原来一样。

### 为什么合 067e96b，而不是 961a2b8

961a2b8 只比 067e96b 多一个提交（"Align five private move footprints…"），而且同样的改动已经在 `candidate/solo-quality-final-hq-v4` 里出现过。这次先合基线，961a2b8 的五个移动脚印修正没有合进来，需要时再单独 cherry-pick。

## gainMeter 第 4 参数

两边含义正好相反，所以不能直接共用：

- 战役侧：`true` 表示 `fixed`，即技能固定奖励，不打 PvE ×0.2 折扣。
- New18 侧：`true` 表示 `combat`，即 PvP 打出来的能量 ×1.25。

现在改成显式字符串，每处调用按它原来来自哪一边标注：

- `'fixed'`：战役侧 10 处技能奖励
- `'combat'`：New18 侧 4 处，分别是命中、受伤、格挡、完美闪避

完美闪避在战役侧原来不带参数，合并后标成 `'combat'`。效果是 PvP 里 ×1.25；PvE 里照常打 0.2 折扣，和合并前一样。

## 本地测试结果

所有测试都在 localhost 上，用的是 `feat/claude-pve-69`，端口 8775。

| 测试 | 结果 |
|---|---|
| 房间合同 | ✅ 通过。360 房、3874 只；每房 7~14 只；同屏 ≤3；精英房每房 4 只精英，同屏 ≤2；分裂不超上限、不重复给钱；errors/broken 为空 |
| solo-dungeon-campaign（15 关转场，3-6 结算单独） | ✅ PASS |
| hq-classic-solo-compat（经典单人和战役入口分开） | ✅ PASS |
| solo-fixed-theme-visual-check（2-2 萨满等怪物素材、章节主题） | ✅ PASS。测试已改为等懒加载的怪物图 |
| 失败 → 结算 → 回大厅 → 新开 1-1 | ✅ 机器人实跑，特斯拉 seed 51，errors [] |
| allsk（51 名英雄每个技能+大招） | ✅ problems 0 |
| pvpsk / cap87 | ✅ errs []。奥丁大招 PvP 24.5，略低于 25 |
| coopnet / fxnet95 | ✅ errs [] |
| pvpnet | ❌ 卡在毕加索调色盘同步到客机这一步。**合并前的 424a47f 也一样失败**，是原有问题，不是这次合并引入的 |
| hq-campaign-playable | ⚠️ 测试本身过期：按旧大厅坐标走路，v4 用不了。合并前也失败。实际入口由机器人走 v4 传送门验证过 |

## 两名英雄实跑（同一 seed 51）

| | 旧规则 bbb0ba4 | 新规则 + 合并后 |
|---|---|---|
| 特斯拉（100 血，远程） | 1-1、1-2 都通过。精英房 0 掉血，16 秒清完 | **1-1 精英房阵亡**，满血进房也一样 |
| 悟空（125 血，近战） | 15 关全通（之前 feat N7） | 1-1 通过，但精英房 103 → 39 血；后面仍在跑 |

**判断：是难度，不是机器人。** 同一个机器人，在旧规则下特斯拉轻松过关。

旧精英房是全员精英，但只有 4 只左右。新规则下是 8~14 只，其中 4 只精英，加上 1.6 倍预算，总压力翻倍以上。精英平摊到各波之后，特斯拉仍然阵亡。

**需要用户定一个方向**（都不改怪物基础属性和保底）：

1. 第 1 章精英房只放 4 只精英加少量杂兵，比如总数 7；
2. 第 1 章精英房改成 2 只精英；
3. 保持现状，接受远程英雄在 1-1 需要绕商店。

## 英雄验收：69 名，Classic Solo，自动测试

- 69 人全部能开局，没有页面报错和 NaN；4 个技能名各不相同，英雄之间没有重名。
- 外观（截图 `new18-sheet.png`）：18 名新英雄都是手绘立绘，风格和老 51 一致，站立大小和脚底正常。
- **New18 不合格项**（Classic Solo / PvE）：

| 问题 | 英雄 |
|---|---|
| I 按下没有触发 | kobe、lindan、laojun（能量不扣） |
| I 扣了能量但人物没有进入大招状态，10 秒 0 伤害 | luffy、lightyagami、thor |
| I 进入大招状态但 10 秒内 0 伤害（可能是增益或反击型，要人看） | hamilton、verstappen、leechongwei、zhugeliang、tyson |
| 伤害型技能在近、中、远三个距离都 0 伤害 | luffy F、kobe R、haaland F |
| 前置条件技能（设计如此，需要确认提示清楚） | gilgamesh F（要先插武器）、lightyagami F |

- 老 51 里同样 0 伤害的伤害型技能：einstein F、mendeleev R、jobs E、lubu R。这些已经在线上，可能是蓄力或延迟触发，没有改。
- 没有自动覆盖、需要人工看的部分：
  - F 和 I 的时停是否不同；
  - I 是否有真实的人物动作；
  - 2.5D 高速移动时判定是否贴合画面。

## 交付建议

- 战役部分（房间规则、平摊精英、大厅 v4、结算、回大厅）可以接入。精英房难度要先等用户定方向。
- New18 在 PvE 不合格（I 和部分技能）。建议继续只开 PvP 私有预览，不要放进 Solo 和战役。

## 追加（用户实测反馈后，2085333）

- **重叠打不到**：PvE 普攻纵深 26→46、身后重叠也算、距离 ×1.15、远程英雄前 3 下轻击贴身也算；子弹纵深 34→50；椭圆范围技能纵深 ×1.3。PvP 不变。网格实测：悟空/特斯拉 上下 ±35、身后半个身位到前方 110 像素都能打中（之前特斯拉轻击任何位置都打不到）。
- **帧率**：地面每帧重画约 5 屏面积 → 分块缓存。RTX 4070 笔记本：1600×900 34→700+ 帧（不限帧），2560×1440 14→700+ 帧；满屏技能大招平均 370+，最慢 1% 帧 ≤16.4ms。画面逐像素对比无接缝。
- 测试：allsk / pvpsk / cap87 / coopnet / 房间合同 / 15 关转场 / 经典单人兼容 / 主题素材 全部通过。15 关转场测试原本有按 G 与秒杀同帧的竞争，已改测试。
- 工具：tools/reach.cjs（判定网格），tools/fps2.cjs（帧率，参数 分辨率）。
- **难度复测**：特斯拉 seed 51 用新判定重打两关全过（之前满血也死在 1-1 精英房）。1-1 精英房 80.6 进 80.6 出，1-1 结束 49 血，1-2 结束 85 血，无报错。之前打不过主要是贴身普攻打不中，不是精英房数值；精英房先不改，等用户自己玩完再定。

## 追加（用户试玩反馈第二轮）

- **能量球**：怪物被打/击倒不再冒 CO₂/CH₄/NO₂ 分子，改为弹落在地上的能量球（index.html 搜 `ENERGY ORBS`）。走近自动吸入，10 秒未捡消失，不再有"逃逸"惩罚；每颗固定 1.5 能量。仍存在 `G.mols` 里，联机快照多发一个地面坐标。经典模式同样生效；结算页 "Gas captured / Gas escaped" 改为 "能量球 / 击败敌人"。
- **大招解锁**：战役里只有击败 1-5 大 Boss 才解锁 I（dungeon-world/runtime.js 搜 `ultEarned`）。之前进任何 Boss 房就解锁。
- **警示牌**：精英房、Boss 房门口外侧立牌（dungeon-world/scene.js 搜 `warnSigns`），房间清完消失。
- 复测通过：allsk（51）、coopnet、solo-campaign-room-contract、solo-dungeon-campaign（连跑 2 次，新增解锁断言；测试在秒杀后清掉能量球，避免传送时吸球导致能量检查误报）、hq-classic-solo-compat。
- **完美闪避贴图**：冲刺不再用出手帧（index.html 搜 `keep the stance frame`）；PvE 里冲刺/完美闪避的无敌不画紫色护罩（搜 `dodgeOnly`），PvP 不变。
- **完美闪避绿幕只盖一半**：全屏滤镜改为屏幕坐标绘制（index.html 搜 `function tintScreen`），慢动作绿幕、大招压暗、空气质量灰幕都用它。
- **精英/Boss 房位置**：dungeon-world/biome-floor.js 的 `make()` 按离出生房的距离排房：Boss 取最远的死胡同，精英取次远，不再随机挨着出生房。复测：`node tools/dungeon-room-depth.cjs`（15000 张图，bossNotDeepest / eliteNearStart / eliteShallower 都应为 0）。
- **韧性**：index.html 搜 `BOSS_POISE_K` / `MOB_TOUGH`（Boss 护甲 ×2，普通怪 2 下才僵直、2 次击倒才倒地，只在 PvE）；地牢 Boss 护甲条在 dungeon-world/scene.js `bossHud`。
- **去掉树叶 / +AIR / 垃圾桶**：只在地牢战役（index.html 搜 `dungeonKill`、`function spawnProp`）。注意 `tools/hq-classic-solo-compat.cjs` 不带参数时默认连 54428 端口，要传网址：`node tools/hq-classic-solo-compat.cjs http://127.0.0.1:<端口>/`。
- **商店/宝箱随机化**：dungeon-world/runtime.js `rollShop`、`chestLoot`；新商品 `maxhp`、`revive` 的购买在 index.html `shopBuy`，复活币生效在 `G.overT` 结束处。测试 `node tools/dungeon-shop-chest.cjs http://127.0.0.1:<端口>/`。
- **设备碰撞**：runtime.js `PROP_FOOT`/`propFoot`（椭圆底座）+ `slide` 里的贴边滑行；map.js `canStand` 认 `rx/ry/fy`。测试 `node tools/dungeon-prop-footprint.cjs http://127.0.0.1:<端口>/`（inside 必须 0；stuck 只剩正面垂直顶墙的情况）。
- **组合大招**：index.html `QTE_LETTERS` / `qteReach` / `startQte` / `qteTick` / `drawQte(p, off)`。地牢里 `drawQte` 收到相机偏移换算成屏幕坐标。测试 `node tools/dungeon-ult-combo.cjs`（需 8775 端口，内部写死网址，换端口改脚本）。
- **商店第二版**：`rollShop` 3–6 件、`shopDX(i,n)` 居中一行、卷轴带 `lv`（第二张同技能卷轴需当前等级等于 `lv` 才能买，`takeShop` 里检查）；急救包补货逻辑已删；biome-floor.js 商店房只保留柜台。`solo-campaign-room-contract.cjs` 的商店断言改成"只能买一次"。
- **战役怪物成长**：runtime.js `resetFloor` 设置 `window.CAMPAIGN_TIER`，index.html `runHpK/runDmgK` 在地牢战役里改用它。检查 `node tools/dungeon-mob-scaling.cjs`（端口写死 8775）。
- **1-5 Boss 重做**：runtime.js `campaignBossTick` / `drawCampaignBossFx`（只在 `SOLO_DUNGEON_CAMPAIGN`），`purification-b01.js` 加了 `repairValve`（老样例不调用），index.html `hitEnemy` 认 `e.dmgTakenK`。测试 `node tools/campaign-boss-1-5.cjs http://127.0.0.1:<端口>/`。以后的 Boss 也要按这个思路：不能站桩打完。
- **地牢闪避限制**：index.html `startDash` 里 `PVE_DASH_MAX=2` / `PVE_DASH_CD=105`（只在 DungeonWorld 激活时）。测试 `node tools/dungeon-dash-limit.cjs`（端口写死 8775）。
- **最大生命上限**：runtime.js `MAXHP_CAP_K=2.2` / `maxHpCap` / `capMaxHp`（每帧在地牢 tick 里夹住）；`solo-dungeon-campaign.cjs` 里最终层保底的期望值改成 275/150。
- **房间怪物数 / 精英**：runtime.js `ROOM_SIZE`、`ELITE_HP_K=2`（`spawnWave` 里标精英后加血）、`trigger` 里精英数 = min(4, ceil(总数/2))，`roomLootK` 跟着用同一个精英数；`solo-campaign-room-contract.cjs` 断言改成按章节的数量范围。
- **地牢选人页**：runtime.js `boot()` 里战役模式用 `PICK_ORDER`/`pickRole`/`PICK_ROLES`/`FACE`（和 roster-picker.js 同一套规则），样式在 ui.css 末尾；测试 `node tools/dungeon-picker-roles.cjs`（端口写死 8775，截图在 tools 目录的 shots/）。
- **传送门 → 地下城选人（2026-12-10）**：
  - lobby/hub.js：传送门只剩 `linked`（→ `launch('dungeon')`）和 `settings`；新增导出 `InteractiveHeroLobby.enterDungeon(id)`，播放走进传送门动画后带 `?dungeonHero=id` 跳转。
  - index.html：adapter `route('dungeon')` → `openSelect('dungeon')`；`selectStep` 里 dungeon 模式按开始 → `enterDungeon`；返回大厅时清掉 `dungeonHero` 参数。
  - roster-picker.js：`getMode` 认 `dungeon`；`paintDungeonMatchups` 列出怪物（`DUNGEON_MONSTERS` + `MON_EL`）；标题 / 按钮 / 属性行用 PvE 属性；样式在 roster-picker.css 末尾。
  - runtime.js：带 `dungeonHero` 时不显示旧选人窗，资源加载完直接 `begin(hero)`。直接输测试网址（不带 dungeonHero）仍保留旧选人窗，方便测试。
  - 测试：`node tools/hq-portal-dungeon-roster.cjs [en|zh] [英雄id]`（端口写死 8775）。`hq-classic-solo-compat.cjs` 改成断言传送门只有两个按钮，经典单人改从旧菜单路径进。
  - 注意：`interactive-lobby` / `hq-campaign-playable` / `hq-first-release-navigation` / `hq-seed-institute` 这 4 个旧大厅测试在这次改动**之前就已经失败**（同样报错，已在上一个提交上对比过），而且里面还点了被删掉的传送门按钮，需要 Codex 按新传送门更新。
- **房间只剩 PvP（2026-12-10）**：index.html `RULES.mode` 默认 1；`ruleRows` 模式只在 1/2 间切换；`netHost` 开房时 mode 为 0 会改成 1；HQ `route('coHost')` 不再给 0。`coopnet.js`、`fxnet95.js` 这类依赖合作房的旧测试需要 Codex 决定删掉或改成 PvP。`pvpnet.js` 在 Picasso 调色盘同步那一步超时，上一个版本同样超时，与本次改动无关。测试 `node tools/room-pvp-only.cjs`（端口写死 8775）。
- **交互键 E（2026-12-11，用户明确要求改键）**：lobby/hub.js `KeyX` → `KeyE`（按键说明、靠近提示同步）；dungeon-world/scene.js `interactKey="E"`；runtime.js 的 keydown 改成捕获阶段，只有 `S.prompt?.do` 存在（商店 / 宝箱 / 传送门）时才拦下 E 并交互，否则不拦，E 技能照常。测试：`tools/dungeon-e-interact.cjs`、`tools/hq-e-interact.cjs`（端口 8775）。旧测试里按 G 交互的地方（solo-dungeon-campaign、solo-campaign-natural-full、interactive-lobby、record-dungeon-motion）已改成按 E。
