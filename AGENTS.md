# AGENTS.md — Smog City Smackdown 接手说明

给接手这个项目的编码代理（Codex 等）看。先把这一页读完再动手。

## 0. 一句话

一个单文件的 HTML5 canvas 横版格斗游戏：`index.html`（约 1 万行、1 MB，HTML+CSS+JS 全在里面，没有构建步骤）。
支持单人肉鸽、本地多人、联机合作、联机 PvP。37 个真实人物英雄，每人 4 个技能 + 大招 + 专属被动。

- 线上：https://smog-city-smackdown.vercel.app
- 仓库：https://github.com/windknows-ai/smog-city-smackdown （`main` 分支）
- 联机中继：Cloudflare Worker `smog-city-relay`（代码在 `relay/`），地址 `wss://smog-city-relay.smogcity.workers.dev`

## 1. 用户的规矩（必须遵守）

1. **用中文回复，说人话**：直接说改了什么、为什么、测了什么。不要堆术语。
2. **按键不要改**。`LAYOUTS` / `KEYLAB` / `MENUMAP` 不动，除非用户明说。
3. **每次改完都要上线**：提交并推送到 GitHub，然后部署到 Vercel 生产环境（见第 4 节）。只改本地不算完成。
4. **画图**：需要新图（英雄立绘、精灵图、特效贴图）时，用 Codex 自己的画图能力画。画图请求被内容审核拒绝时，**不要换说法绕过去重试**，直接告诉用户，换个人物/方案（先例：梅西被拒 → 换成了阿梅莉亚·埃尔哈特）。
5. 用户报 bug 时说的"客户端/客机"指联机里的非房主一方（guest）。
6. 每修一个 bug，在 `BUGS.md` 里加一行；每做一次数值调整，在 `BUGS.md` 的"平衡调整"小节加一行（日期 + 改前 → 改后）。

## 2. 目录

```
index.html        整个游戏
spr/              英雄精灵：<id>.webp 站立，<id>_w/_h 攻击预备/出手帧，<id>_k0..k3 走路 4 帧
art/              英雄立绘 864×1296 webp（英雄图鉴页）
fx/  ico/  mon/   特效贴图 / 图标 / 怪物精灵
i18n/zhmap.json   中文词典 [[英文, 中文], ...]，是中文翻译的唯一来源
tools/            测试和工具脚本（Node + puppeteer-core，用本机 Chrome 无头跑）
relay/            联机中继 Worker（Durable Object，WebSocket + WebRTC 信令 + TURN）
BUGS.md           所有 bug 和平衡调整记录
README.md         面向玩家的功能介绍
.vercelignore     部署时排除 tools/ i18n/ relay/ 等
```

## 3. 本地运行与测试

```bash
cd tools && npm install            # 第一次：puppeteer-core + esprima
node tools/serve.js .              # 在仓库根目录起静态服务器：http://localhost:8765/index.html
```

Chrome 路径默认 `C:/Program Files/Google/Chrome/Application/chrome.exe`，别的机器设环境变量 `CHROME=...`。

所有测试脚本第一个参数都是游戏 URL：

| 命令 | 测什么 | 通过标准 |
|---|---|---|
| `node tools/allsk.js http://localhost:8765/index.html` | 每个英雄每个技能 + 大招在 PvE 里都能放、都打得到人 | `problems 0`、`errs []` |
| `node tools/pvpsk.js <url>` | PvP 里每个技能都能打到对手 | 无报错 |
| `node tools/cap87.js <url>` | PvP 每次施法对同一对手的伤害上限 | Q/E/R ≤10、F ≤20、大招 ≤35，再分别乘以职业系数 |
| `node tools/pvpnet.js <url>` | 两个浏览器开房间+加入，联机 PvP 打一会儿 | `errs: []`，双方状态一致 |
| `node tools/parry.js <url>` | PvE 截拳道、PvP 格挡和反击、使用受击前钩子的英雄 | 每项 `PASS` |
| `node tools/roles-batch1.js <url>` | 疫苗和掩护的队友保护、首枚样机、碳定价区域 | 每项 `PASS` |
| `node tools/traits-range.js <url>` | 37 个英雄被动代表性条件，PvE/PvP 自动索敌距离边界 | 每项 `PASS` |
| `node tools/training.js <url>` | 训练营 PvE/PvP、等级、队友技能与人偶、能量、冷却、训练换人、状态特效和存档隔离 | 每项 `PASS` |
| `node tools/painted-combat.js <url>` | PvP 距离索敌、血量护盾条、状态图与莎士比亚的逐帧素材 | 每项 `PASS` |
| `node tools/combat-resources.js <url>` 和 `node tools/matchcards.js <url>` | 冲刺、额外跳与 PvP I 档大招，图鉴、选人和 ESC 的实战模式说明 | 每项 `PASS` |
| `node tools/roles-solo.js <url>` | PvP 职业伤害和禁锢、PvE/PvP 队友技能、换轮清场、Solo x-4 存档奖励 | 每项 `PASS` |
| `node tools/coopnet.js <url>` | 联机合作 | `errs: []` |
| `node tools/fxnet95.js <url>` | 联机时客机在下一关/再来一局后还能收到音效特效 | 客机 `rx` 跟着主机 `fxSeq` 一起涨 |
| `node tools/uicheck.js <url> en` 和 `... zh` | 443 个界面的文字溢出/重叠/漏翻译，含英雄图鉴双模式和 PvP 结算 | `0 problems`；截图在 `shots/` |
| `node tools/soak.js <url>` | 长时间跑有没有报错/卡死 | 无报错 |

`uicheck` 只查文字，**不查图片之间的重叠**。改了界面布局一定要自己截图看（puppeteer `page.screenshot`，视口 1280×720；游戏逻辑画布是 960×540）。

在浏览器控制台/`page.evaluate` 里可以直接摸全局变量：`G`（当前对局）、`ME`、`NET`、`RUN`、`CLASSES`、`HK`、`SIG`、`newGame()`、`netHost()`、`netJoin(code)`、`menuPress('start')`。
测试按技能时给 `p.buf[action] = 5`（真实按键就是 5，设 1 会在用之前衰减掉）。
测 PvP 伤害时关掉干扰：`G.pvp.chaos = false; G.truck = null`（卡车撞人 14 伤害会污染数据）。
测 PvE 命中时用 `gob`（哥布林）当靶子；`brute` 会举盾挡小伤害。

## 4. 部署（每次改完都做）

维斯塔潘只使用 `heroes/verstappen.js`（Claude 新版，起始提交 `d556a530`）和配套的 9 张新图。合并 `candidate/verstappen-rebuild`、`candidate/ordered-w12-verstappen`、`candidate/wave12-verstappen-17`、`feature/verstappen-vertical-slice` 时，保留当前主线中该角色的技能、美术和帧参数，排除已撤回的旧技能、图片和测试。合并后及发布前运行 `node tools/verify-verstappen.cjs`。

```bash
git add -A && git commit -m "简短英文说明" && git push
npx -y vercel@latest deploy --prod --yes --name smog-city-smackdown     # 在仓库根目录跑
curl -s "https://smog-city-smackdown.vercel.app/?v=$RANDOM" | grep -c "<这次改动里独有的一段代码>"   # >0 才算真的上线
```

`.vercelignore` 已经把工具目录排除了。`vercel.json` 设了 `no-cache`，玩家刷新就能拿到新版。
中继 Worker 很少需要改；要改的话 `cd relay && npx wrangler deploy`（需要 Cloudflare 登录）。

## 5. 中文翻译

游戏所有文字在代码里写英文，运行时用 `I18N` 词典（`index.html` 里以 `const I18N = {` 开头的那**一整行**）替换成中文。不要手改那一行。

```bash
node tools/i18n.js            # 用 i18n/zhmap.json 重建 I18N 行，并列出没翻译的英文字符串
node tools/i18n.js add.tsv    # 先把 add.tsv（每行 "英文<TAB>中文"）合进词典再重建
```

- 模板字符串里的 `${...}` 在词典里写成 `{0}`、`{1}`，和"未翻译"列表打印的完全一样。
- 未翻译列表里有不少是内部字符串（`LB`、`CO2`、`use strict`、字体名），不用管；只翻玩家能看到的。
- 英雄图鉴会去掉开头的 "The "，所以称号 `The Oracle of Omaha` 要翻 `Oracle of Omaha`。
- 加了任何新文字（技能名、描述、等级说明、提示、弹字）都要补翻译，然后跑 `uicheck ... zh`。

## 6. 代码地图（行号会漂移，用 grep 找名字）

| 区块 | 搜这个 |
|---|---|
| 输入/按键 | `/* ---------------- INPUT` 、`LAYOUTS`、`ACTS` |
| 语言 | `const I18N = {`、翻译函数 `L(` |
| 音效 | `/* ---------------- AUDIO`、`function sfx(` |
| 英雄名单与外观 | `const ROSTER =`（JSON，id/name/title/field/arch/颜色） |
| 被动 | `const SIG = {`、`sigOf(` |
| 状态/开新局 | `/* ---------------- STATE`、`function newGame(` |
| PvP 命中 | `function hitPvP(` |
| 玩家受伤 | `function hurtPlayer(` |
| 特效/联机特效同步 | `/* ---------------- FX`、`function fxRec(`、`replayFx` |
| 怪物 | `/* ---------------- ENEMIES`、`/* ---------------- BOSSES` |
| 玩家/大招/施法 | `/* ---------------- PLAYER`、`function startUlt(`、`function castTick(` |
| 肉鸽 | `/* ---------------- ROGUELIKE RUN`、商店 `/* ---- the shop` |
| 元素克制 | `/* ---------------- ELEMENTS` |
| 英雄图鉴页 | `/* ---------------- HERO DEX` |
| **英雄技能框架** | `const HK = {}`、`function hkHero(`、`function hkHit(` |
| PvP 伤害上限 | `const PVP_CAP`、`ULT_PVP_K`、`mkSrc`、`srcPush` |
| 每个英雄的技能 | `/* ===================== <英雄名>` |
| 渲染 | `/* ======================= RENDER`、精灵 `const SPR = {}, SPRA =` |
| 菜单/界面 | `/* ---------------- MENU UI KIT`、`/* ---------------- SCREENS` |
| 联机 | `/* =================== ONLINE`、`/* ---- guest ----` |
| 主循环 | `/* ---------------- LOOP` |

### 英雄技能框架

```js
hkHero('id', {
  ult:'大招名', ud:'大招说明', jumps:3?, heal:true?, tips:[...],
  sig:{name, desc, dmg(p,e,a), hit(p,e,a), hurt(p,d), preHurt(p,d,dir,el), tick(p), ...},   // 被动钩子
  sk:[ [技能id, 名字, 冷却帧, 能量, 说明, 'MOVE'|'DAMAGE'|'CONTROL'|'SHIELD'|'ZONE'|..., [I级说明, II级, III级]], ×4 ]   // 依次是 Q E R F
});
HK[技能id]  = {at:出手帧, dur:总帧数, fn(p, lv), tick?(p, t, lv), move?, ground?};
HULT[英雄id] = {tick(p, T, fire)};     // 大招，T = 大招档位，fire = 第一帧
hkKind('特效名', o => { /* 画 */ }, 画在上层?);
```

- 技能槽内部名：Q=`gale`，E=`root`，R=`vac`，F=`beam`，大招=`ult`。
- 实际冷却 = `sk[2] × 1.3`（`CD_K`），60 帧 = 1 秒。例：雷军 SU7 写 840 → 18.2 秒。
- 常用工具函数：`hkHit`（打一个）、`hkArea`（椭圆范围）、`hkNear`（找最近敌人）、`hkFx`（挂一个持续特效对象，可带 `tick`）、`hkShot`、`hkBlast`、`hkLob`、`hkDash`、`healP`、`slowE`、`stunP`、`ultHitAll`、`popText`、`sparks`、`ring`、`sfx`。
- `foes(p)` 返回 p 的敌人：PvE 是怪物，PvP 是对手玩家。所以同一份技能代码 PvE/PvP 都能用，PvP 走 `hitPvP`。
- 技能等级只在肉鸽里有（商店买 I/II/III 卷轴）；**PvP 和经典模式永远是 I 级**。用户之前问过 PvP 技能等级怎么定，还没定下来，别自己改。

### PvP 伤害上限系统（容易踩坑）

- 每次施法开始时建一个来源令牌 `SRC = {p, slot, cap, used:Map}`（只在 `G.pvp` 时）。施法、大招、技能留下的弹道/区域/持续特效都带 `_src`，后续每跳伤害都记在同一次施法上，打满上限就不再伤害这个对手。
- **新代码往 `G.proj` / `G.zones` / `G.roots` 里加东西时必须用 `srcPush(G.proj, obj)`，不要直接 `.push`**，否则伤害不受上限约束。`hkFx` 自动带。
- 大招伤害太低的英雄在 `ULT_PVP_K` 里乘倍率，目标是大招总伤害 25–35。改英雄大招后跑 `cap87.js` 复查。
- `TICKOBJ`：持续存在（life > 60 帧）且不动的东西（电塔、法阵）在 PvP 里只扣血不打硬直；会动的东西只有第一次撞到有硬直。

### 联机

- 房主权威：房主跑全部逻辑，按固定节奏发快照给客机；客机只发输入、渲染快照。传输优先 WebRTC P2P，失败走中继。
- 音效、命中火花、伤害数字等是"事件"：房主 `fxRec` 记下来，带递增编号放进 `G.fx`，快照里发 `X`；客机 `replayFx` 只播编号比已见过的大的。编号在 `NET.fxTop` 上一直往上数，**不能随 `newGame` 清零**（BUGS #39 就是这个）。
- 新增需要客机看到的东西：特效用 `hkKind` 注册（会按下标同步），声音/弹字走现有的 `sfx`/`popText`（会被 `fxRec` 记录）。改完跑 `pvpnet.js`、`coopnet.js`、`fxnet95.js`。

### 加一个新英雄（完整清单，照 `buffett` / `naiwa` 抄）

1. `ROSTER` 加一项（id、name、title、field、arch、外观色），再把 id 加到 `PICK_ROLES` 的一个选人定位组。
2. `hkHero(...)` + 4 个 `HK[...]` + `HULT[id]` + 需要的 `hkKind`，放在最后一个英雄区块后面。
3. 图标/元素表（搜 `brucelee:'flow'` 和 `brucelee:['flame'` 那两张表）、`FACE`（立绘裁头像的中心点）、`sigReset` 里清被动状态。
4. 画图：立绘 → `art/<id>.webp`（`tools/artwebp.js` 缩到 864×1296）；攻击三帧 和 走路四帧 画在绿幕上，用 `NP=3 node tools/keysheet.js <图目录> spr <id>`（走路 `NP=4`）切图，脚本打印的 meta 填进 `SPRA` / `SPRM` / `SPRWM`。
5. PvP 大招倍率 `ULT_PVP_K`（跑 `cap87.js` 算）。
6. 全部文字补中文，跑 `allsk`、`pvpsk`、`cap87`、`uicheck en/zh`、`pvpnet`、`coopnet`，再截图看英雄页和选人页（37 个英雄时选人网格已经 8 行，很挤）。
7. README 英雄数、BUGS.md 平衡小节记一笔。

## 7. 正在做 / 没做完

1. PvP 技能等级规则：待用户决定（见上）。
2. BUGS #4 联机卡顿：本地测量已经不卡，等用户两台真机确认。

## 8. 历史经验（别再踩）

- 改布局后 `uicheck` 全绿不代表没问题：它不看图片重叠。英雄页顶部头像条、选人网格都出过只有截图才看得出的重叠。
- 未知的音效名会静默无声：`sfx` 只认已有名字（搜 `function sfx(` 附近的表），比如没有 `pop`、`splash`，用 `hit`、`sink`。
- 改 `hitEnemy` 或在外面包一层做统计时，注意不要重复记一次命中。
- 改 `newGame` 时想清楚哪些状态要跨局保留（联机事件编号、肉鸽 `RUN`）。
- 大文件编辑：用精确字符串替换，并确认匹配次数正好是预期（之前的补丁脚本都会检查匹配数，不对就整体放弃）。改之前留个备份。
