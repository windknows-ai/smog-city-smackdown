# 给 Codex：把 Claude 的 PvE 地牢接入正式站

> Claude 没有推送、没有部署、没有动正式站。下面所有事情由 Codex 做。
> 写于 2026-12-11，对比的是当天的正式站 https://smog-city-smackdown.vercel.app 。

## 0. 先搞清楚三样东西

| | 是什么 |
|---|---|
| **正式站现在** | 对应提交 `526f319`（HQ v4 大厅），加上部署时的 CDN 改写（`<base href="/_static/…">`、`cdn-deferred-fx.js`、`SmogFXAssets`）。不是 GitHub `main`。没有 `dungeon-world/`（404），没有 New18 英雄（`heroes/nw-thor.js` 404）。 |
| **Claude 的分支** | 本地分支 `feat/claude-pve-69`，最新提交 `8189472`，worktree 在 `D:/Documents/smog-claude-69`。**没推到 GitHub**，在同一个本地仓库里直接用分支名即可。 |
| **分支里有什么** | 一部分是 New18 基线 `067e96b`（你那边的 `candidate/wave14-integrated-17` 已经包含它，也包含 `526f319`），另一部分是 Claude 的 PvE 工作：`git log --oneline 067e96b..feat/claude-pve-69`，139 个提交。只需要后面这部分。 |

分支缺正式站之后的两个提交，合并时会自动带上：`526f319`（HQ v4）和 `ebd5e7d`（PvP 回合结束停特效，在 `fix/pvp-round-end-damage`）。

## 1. 怎么合

在你下一次要上线的集成分支上（比如 `candidate/wave14-integrated-17` 的后续，或者你当前的发布分支）：

```bash
git merge feat/claude-pve-69
```

我用 `git merge-tree` 试合过，**不改任何分支**，结果如下。

### 合到 `candidate/wave14-integrated-17`

有 3 个文件冲突，其余全部自动合并（`lobby/hub.js` 也自动合并了）。

#### `index.html`：8 处冲突

1. **`const I18N = {` 那一整行**
   - 不要手改。
   - 先随便取一边，然后跑 `node tools/i18n.js`，用合并后的 `i18n/zhmap.json` 重建这一行。
   - `zhmap.json` 本身是自动合并的；如果它也冲突，两边的条目都要保留。
2. **玩家初始状态那一行**（`cubeT:0, stuT:0 …` 和 `cast:null, qte:null …`）
   - 两边的字段都要保留：你那边的 `mbFreezeUntil:0`，加上我这边的 `pveUltCD:0`。
3. **`hitEnemy` 里的 `pinE` / `sigHit`**
   - 用你那边的 `pinE(e, a.pin, a.pinFighterFrames, a.pinEnemyFrames)`。
   - 用我这边的 `if(by&&!a.dungeonAugment) sigHit(...)`。
4. **普攻射程 `const p = ME, cz = …`**
   - 我这边新加的 `pve` 判断要留：在 PvE 里远程英雄的普攻也走近身判定（PvE 打击距离修正，提交 `2085333`）。
   - 你那边的 `teslaStaff`、达芬奇 L1–L3 例外也要留。
   - 合起来写成：`const ranged = !pve && isShooter(p) && !teslaStaff && !(p.cls==='davinci'&&…) && a.id!=='SL' && …`
5. **大招说明文字（`effect = L('Lock eligible fighters…` / `copy('Mark fighters…`）**
   - 用你那边的，那是更新的大招描述。
6. **雷军 SU7（`hkFx({kind:'car'…`）**
   - 保留你那边新增的 `px:finish??(…)`。
   - 同时保留我这边的 `maxRun` 和 `LEI_SU7_DUNGEON_MAX`：只在地牢里生效，车开 520 像素就停，III 级在终点掉头一次。
   - 冲突里有 `const px = o.x` 这一行，它是我用来累计行驶距离的局部变量，和对象上的 `px` 字段不是一个东西。
7. **拜登火车（`hkFx({kind:'train'…`）**
   - 用你那边的。我没改拜登，这里冲突只是因为上下文挨着。
8. **免疫判定（`e.state==='ult'&&!NW_HOMELANDER.own(e)…`）**
   - 两边合起来写：`(e.state==='ult'&&!NW_HOMELANDER.own(e)&&!leeRallyOwner(e)) || e.state==='qte' || (e.state==='dash' && e.t<=13 && G.pvp) || parryOn(e)`
   - `&& G.pvp` 是我加的：PvE 冲刺不再给无敌（提交 `aa56ef9`）。

#### `heroes/leijun-performance.js`：2 处冲突

- 吸尘器、音箱两处。
- 保留你那边新加的 `airProjection(...)`。
- 同时保留我这边把画图包进 `dungeonSkillArt(o.by,o.x,o.y,()=>…)`：地牢里角色缩小后，技能图跟着缩。
- 写成：`if(hot){ vfxRange…; airProjection(…); }`，后面接 `dungeonSkillArt(o.by,o.x,o.y,()=>vacuum(…))`。音箱同理。

#### `BUGS.md`

两边新加的行都保留。

### 另外注意

GitHub `main`（`3247c58` 和 `ddb8bf5`）也改了米家生态链 `LEI_ECO` 和 F 技能时长。

- 我把 `LEI_ECO` 改成了 getter：PvE 下范围 ×1.3（`*Body` 系数除外），持续 ×2；PvP 不变。基础数值放在 `LEI_ECO_BASE`。
- 如果你的发布分支含有 `3247c58`，请把它改过的数值写进 `LEI_ECO_BASE`，不要覆盖掉 getter。

## 2. 合完之后必须改的一处：放开地牢的本机限制

`index.html` 第 85–86 行左右：

```js
const SOLO_PURIFICATION = SOLO_DUNGEON && new URLSearchParams(location.search).get('soloDungeonPurification')==='1' &&
 ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
```

**要把 `&& [...].includes(location.hostname)` 删掉。** 不删的话，正式站从大厅传送门进去只能拿到旧的试做地牢，不是三章十五关的战役。

`dungeon-world/runtime.js` 第 10–11 行的 `soloDungeonGrowth` 是测试夹具，**保留它的本机限制，不要动**。

## 3. 这次上线后，正式站会变成什么样

### 大厅（HQ v4）

- **传送门**
  - 现在点开是：经典横版单人 / 开房合作 / 加入 / 设置。
  - 改成只有：**进入地下城**、设置。
  - **旧的横版单人入口删掉了**；开房合作、加入也删掉了（联机地下城还没做）。
- **进入地下城**
  - 会打开和横版单人一模一样的原生选人界面（角色排序、按职业筛选）。
  - 右边原来显示"克制/被克制的英雄"，改成显示**克制/被克制的怪物**（哥布林、机器人、炸弹兵、史莱姆、壮汉、石像）。
  - 没有 PvE/PvP 切换。
  - 选完直接进地牢，不会再弹第二个选人框。
- **交互键**：X 改成 **E**（用户明确要求改键）。操作说明和靠近时的按键提示都改成了 E。
- **开房间**：模式只剩 PvP 的两个：自由混战、2v2。"合作·对抗怪物"删掉了，`netHost` 会把旧的模式 0 强制改成 1。

### 地牢（全新，正式站以前没有）

- **结构**：三章十五关，固定主题，最后一关 3-6 单独结算；1-5 有 Boss；打完 Boss 走传送门进下一关。
- **房间大小**
  - 每间房的怪数：第一章 4–7，第二章 5–9，第三章 7–11。
  - 同屏最多 3 只。
  - 精英约占半房，上限 4 只。
- **精英**：血量 ×2，伤害不变。
- **经济**
  - 复活 220 CR。
  - 每层金币 +5%，商店价格每层 +6.5%。
  - 商店随机上 3–6 件，不补货。
  - 宝箱随机掉落；打完精英房后，宝箱掉卷轴和装备的概率更高。
- **角色**
  - 最大生命上限：基础值的 2.2 倍。
  - 冲刺：连续两下，然后冷却 1.75 秒。
  - 地牢里没有嘲讽（T）。
  - 大招要打完 1-5 的 Boss 才解锁。
  - 能量靠打出来的能量球。
  - 冲刺不再无敌。
- **E 键**
  - 身边有商店商品、宝箱或传送门时，按 E 是交互，不放技能。
  - 身边没有时，按 E 照常放 E 技能。
- **界面**
  - 技能按钮里显示能量消耗（"30 EN"，能量不够时变红）。
  - C 键打开角色总览，样式重做过。
  - 小地图一进来就显示全部房间，Boss、精英、商店、宝箱、出口各有图标。
- **雷军**
  - SU7 在地牢里最多开 520 像素。
  - 米家生态链 F：PvE 范围 +30%，持续时间 ×2；PvP 不变。
- **怪物**
  - Boss 的韧性 ×2，小怪要挨 2 倍次数才会硬直或倒地。
  - 1-5 Boss 重做：会换位置冲锋，有阀门护甲，二阶段放毒池，出现通风口伤害窗口。

### 不受影响的

- PvP 的数值、按键、技能。
- 经典模式本身：代码还在，只是大厅传送门不再提供入口。
- New18 私有英雄的开关：仍然只在 `127.0.0.1:53967` 加 `?newKits=private-eighteen-release` 时启用。

## 4. 上线前请跑的测试

在合并后的代码上，用本地服务器跑：

```bash
node tools/serve.js .   # 或 PORT=8775 node …/serve.js <仓库目录>
```

| 命令 | 通过标准 |
|---|---|
| `node tools/solo-dungeon-campaign.cjs http://127.0.0.1:8775/` | `PASS 15 G transitions …`（名字没改，实际按的已经是 E） |
| `node tools/solo-campaign-room-contract.cjs …` | PASS（每房 4–11 只，同屏 ≤3） |
| `node tools/dungeon-e-interact.cjs …` | PASS |
| `node tools/hq-e-interact.cjs …` | PASS |
| `node tools/hq-portal-dungeon-roster.cjs … en`，再跑一次 `zh` | PASS（传送门 → 原生选人 → 进地牢） |
| `node tools/hq-classic-solo-compat.cjs …` | PASS |
| `node tools/room-pvp-only.cjs …` | PASS |
| `node tools/dungeon-dash-limit.cjs`、`dungeon-no-taunt.cjs`、`dungeon-elite-stats.cjs`、`dungeon-leijun-su7-eco.cjs` | 都 PASS |
| `allsk` / `pvpsk` / `cap87` / `coopnet` / `fxnet95` / `uicheck en/zh` | 同 AGENTS.md 第 3 节的通过标准 |

已知问题，不是这次引入的：

- `pvpnet` 卡在毕加索调色盘同步。合并前的提交上也一样卡。
- `hq-campaign-playable`、`interactive-lobby`、`hq-first-release-navigation`、`hq-seed-institute` 是按旧大厅坐标写的测试，已经过期。在合并前的提交上也失败。

## 5. 上线后在正式站上核对

1. 打开正式站 → 按 Enter → 大厅。走到传送门按 **E**：
   - 只看到"进入地下城"和"设置"两个按钮；
   - 不再有横版单人、开房合作、加入。
2. 点进入地下城 → 选人界面右侧显示怪物克制 → 选人 → 进到 1-1，界面上显示章节和关卡。
   - 如果进去的是没有关卡号的旧试做地牢，说明第 2 节的本机限制没删。
3. 在地牢里：
   - 宝箱或商店旁按 E 是交互；空地上按 E 放技能；
   - 冲刺连按第三下会出现"闪避冷却"；
   - 小地图上能看到各种图标。
4. 开房间：只有自由混战和 2v2。
5. 用 curl 确认新代码真的上线了：

```bash
curl -s "https://smog-city-smackdown.vercel.app/dungeon-world/runtime.js?v=$RANDOM" | grep -c "MAXHP_CAP_K"   # >0
curl -s "https://smog-city-smackdown.vercel.app/lobby/hub.js?v=$RANDOM" | grep -c "KeyE"                    # >0
```

另外，`vercel.json` 已经给 `dungeon-world/` 下的图片设了缓存规则。`.vercelignore` 在分支里也改过，确认它没有把 `dungeon-world/` 排除掉。

## 6. 文档

- 每一项改动的细节、数值和测试名：`docs/claude-pve-final-handoff.md`。
- bug 和平衡调整：`BUGS.md` 末尾 2026-12-10、2026-12-11 的条目。
