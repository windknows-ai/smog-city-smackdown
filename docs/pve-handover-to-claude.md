# Smog City Smackdown | PvE / Hero HQ handover to Claude

加拿大东部时间 2026-12-10。本文交接已存在的实现与证据，不代表合并、部署或验收。Frank 负责 Claude 与 Dot 之间的信息转交：Claude 主责大厅、PvE 前端/场景/动画、Solo 首发、功能整合及 PvE 55 项交付；Dot 仅负责被明确交办的战斗、碰撞、伤害、联机、同步、复杂故障和回归支持，并继续原有非 PvE 工作。不要并行做第二套 Solo，也不要改另一方主责文件。所有重复测试只在 localhost；禁止生产或 Preview 批测。

## 基线、交付和回退

|用途|分支 / Commit|证据与限制|
|---|---|---|
|最后已独立验证的正式大厅|release/hq-on-588a117 下的 67cb64f；部署 dpl_9gpQd6zscwsPA97d5Vrcq5bsR5FV|当时正式域名默认 HQ；实际访问筛选角色、走大厅、竞技场、经典 Solo 与经典菜单正常。不含新 Solo 或 23 人。历史上线与本次事故见下一行；本文件不把历史通过当作当前 CDN 事实。|
|当前正式站（已恢复）|67cb64f；原部署 dpl_9gpQd6zscwsPA97d5Vrcq5bsR5FV|只恢复官方 alias 到既有准确部署，没有重建或合入新内容。正式 HTML SHA-256 26D5BB172E4A0D7168695E2A87BF9F3FB70A614B3BE1694AD0C9A25430BDA166 与基线一致，A4 仍在；恢复前已在 localhost 验证 HQ 和 2-2 的三波、萨满回血 44.2、零 JS 错误。|
|本次正式域名版本漂移（恢复前观察）|2026-12-09 23:45（多伦多）CLI 部署 3247c58；保留此部署和源树|正式 alias 当时指向此版本；从 ab01824 分叉，不含大厅、aa9ee63 或 A4。保留供追溯；它没有随恢复被删除，也没有把该提交合入候选。|
|正式大厅之前的完整回退点|588a117；部署 dpl_5FFGC8zdJWDGGdz9gGBuDgtJCP6C|包括旧 51 人、大招和 A4；不等于新版大厅。|
|HQ 架构与视觉素材来源|prototype/hq-architecture 31def8e；发布基线 67cb64f|项目内真正分层素材和 8 区；不是概念图直接铺满背景。先前认可布局作为参考；Claude 可在保留入口契约下改视觉。|
|HQ 本地最新独立修复|candidate/hq-touch-room-code 54b626d|改房间码输入，不代表手机实机通过或上正式服。|
|15 关运行版本|candidate/hq-solo-doorway-trigger，运行提交 e241a0f，分支至 4106689|旧候选大厅外观，三个固定世界主题，15 关与 3-6。门洞修复后已做同局自然通关，未正式部署。|
|前一 Solo 候选|candidate/hq-solo-first-release-compat 0925bd1；主要运行改动 94ef46c|用于定位兼容、完美闪避治疗、成长保底、自然死亡样例；不能用旧绕精英的探索跑冒充自然通关。|
|经典 2-2 第一波恢复点|fix/solo-shaman-heal aa9ee63|历史修复萨满治疗；旧正式 67cb64f 曾通过三波回归。新反馈须检查实际线上字节及在本地复现；不假设它与新版门锁问题同源。|

Git 在同一个本地仓库的多个 worktree 中。工作目录基准为 Windows 的 Codex 目录，优先从上述已命名引用读取而不是从临时目录复制。用 git show、git diff、git log 精确核对对象；未经协调不要把候选推远程、重置、删除引用或修改正式分支。

## 开发分支盘点（未自动合并）

|子域|本地引用与当前短 Commit|
|---|---|
|大厅|prototype/interactive-hero-lobby b1693bd；prototype/hq-architecture 31def8e；prototype/hq-ffa-reconnect b8c4dfb；candidate/hq-command-art 43ae184；candidate/hq-north-bulkhead 077213f；candidate/hq-route-ownership ca4869a；fix/hq-first-release-navigation f0edd40；fix/hq-seed-acceptance f175fe5；candidate/hq-touch-room-code 54b626d；release/hq-on-588a117 7c125c6（后者仅更新发布测试，线上游戏字节为 67cb64f）。|
|地牢路线、实装|prototype/solo-original-dungeon-world a2020a2；prototype/solo-topdown-dungeon 6b47a02；prototype/solo-street-routes eb7ab2b；prototype/solo-district-rooms 39b4e26；prototype/solo-connected-native bed5c82；prototype/solo-dungeon-interaction-balance f775cc8；prototype/solo-dungeon-motion e37661e；prototype/solo-dungeon-popup de8f664；prototype/solo-dungeon-pickup-feed 68bf4b7；candidate/solo-hq-three-theme-art decd59d；fix/hq-campaign-playable de9a72a；candidate/hq-solo-first-release-compat 0925bd1；candidate/hq-solo-doorway-trigger 4106689。|
|共享技术候选|work/dungeon-movement 6d13e0d；work/dungeon-dash 12dd5aa；work/dungeon-escape ff1c013；work/dungeon-skill-scale 0ae5c33；work/dungeon-skill-visual-audit 9b80817；candidate/dungeon-character-overview 1576f17；candidate/pve-native-ultimate-rank 188f7c6；fix/solo-shaman-heal aa9ee63。|
|主题与战斗研究|prototype/purification-pilot-integrated e7255d0；candidate/pve-purification-scene-motion de7c272。全目录文档见下；已有设计不是已实装。|

盘点方法：使用 Git worktree 列出的所有匹配 PvE/HQ 分支的挂载目录检查 git status --short，没有发现未提交文件；没有暂存、清理或写入这些工作区。没有从无引用、已停止的临时进程取作运行状态。未纳入版本库的全程测试日志保留为证据，见下；未经 Frank 同意不把本地临时目录当长期交付位置。

## 代码结构与契约

- index.html 是原生入口、51 人战斗、PvP/PvE 模式与房间状态入口、战役启动/归还桥。只接必要接口，不能从旧候选整文件覆盖新的正式基线。经典 Solo、竞技与房间码的公开路径必须保持；用传统界面开关保留回退。
- lobby/hub.js、hub.css 与 records.js 管界面、互动和连接入口；architecture.js、finishes.js、lobby/art 管新版大厅空间、层绘与素材。大厅路由负责选择启动方式，不应该重新实现战斗、覆盖房间网络状态或修改战役进程。触屏输入候选要独立复验，不能假设 iOS/Android 已过。
- dungeon-world/map.js 是地图坐标、拓扑及通行约束，biome-floor.js 负责确定种子及章/关主题、房数和房型数据，runtime.js 链接移动/门锁/房间/生成/原生敌人/战役转换，scene.js 与 ui.css 管渲染、HUD、过门动画和 3-6 界面，progression.js 管奖励和成长数据；character-overview.js / .css 管 C 键面板；hero-augment-sample.js 是实验增强，不代表 51 人已配全；purification-b01.js 是净化站实际含阀门的 Boss 样板。
- 三章首发为 1-1 至 3-5 的 15 个战斗关，3-6 是结算而不是第 16 战斗关；每战斗关 7–9 房，保留不同地图布局、旁路以及老角色与原生怪物。锁门逻辑等玩家确实进入安全范围才锁，不能脚贴墙跳过必打房，不能人在门洞被夹。用原生 G 出口转关；通过战役原生完成旗控制 3-6，不用仅伪造页面状态。
- 商店实体、宝箱掉落、拾取/合并、道具、金币、护甲、技能点/强化及 A/B 证据存在，但各项程度不同。优先用已接入条目，不重写经济大表，不把随机房、遗物全量、多人同步或全装备当成已完成。3-5 保底普通输出至少 2.3×、基础最大 HP 至少 2.5×，通过局内成长保障，只在合格真实流程进入时生效；不得叠乘重复、把上限提高当作免费满血、改掉已经批准的技能消耗或刷新概率。完美闪避 +12 HP 一次结算，保留角色自有回血和商店血包。
- 美术与敌人：dungeon-world/art 有场景以及 purification-enemies 样板；art、spr、mon、fx、ico 复用原角色/怪物资源。净化站已经有 8 普通待机图和 B01 图，B01 有双阀/二阶段；其他 20 主题不应视为已完成。21/420 的设计见 docs/dungeon-design/chapter-1.md 至 chapter-3.md、purification-pilot-plan.md、economy-discussion.md、dungeon-biome-and-monster-tracker.md、dungeon-loot-system.md、dungeon-relic-tracker.md 和 dungeon-economy-and-progression.md；首发暂不批量制作规模美术。
- 联机：relay/worker.js、relay/wrangler.toml 提供 Cloudflare 现有通信；大厅调用原来的房间、组队与单人路由。留意版本、断线重连、房间密钥、旧技能/特效 ID，以及测试只使用独立房间；客户端和后端的凭据不在本文。经典合作可进入和过首波，尚未证明三章新版 PvE 真实联机完赛、成长/奖励同步与中途续跑。
- 手感规则：PvE CD／攒能、完美闪避回血规则、360 度冲刺、禁止 U 或普通跳、角色尺度与判定、特效缩放不应该改动原竞技模式。变更共享战斗/碰撞/网络接口前，先从同一正式基线开独立分支，在至少两个模式跑回归后提交最小补丁或明确 API 差异。

## 正确整合与本地验证

1. 先让 Frank 确认当前真正正式基线与根目录的工作分支。备份已有本地 refs，开全新整合 worktree，例如：git worktree add -b integration/claude-pve <absolute-new-folder> <verified-production-commit>。不要切换正在编辑的别的 worktree。
2. 按路径核对 git diff 67cb64f e241a0f -- index.html lobby dungeon-world。保留 Claude 最新大厅前端和原 51 正式资产/接口。接入战役只移植 dungeon-world 完整运行模块及其确需的 index.html 启动/返回 hooks；新大厅的 CSS、布局、高层入口保持当前 Claude 版本。map.js 等共享文件要对照地图签名、HQ 合法坐标与战斗合法碰撞，再做可审查的定点合并。不要整支 cherry-pick HQ 发布去覆盖 Solo runtime，也不要把旧大厅一并带过来。
3. 默认保持经典路线可用；新战役先保持显式隔离入口。用不同种子验证选角/单人恢复、同局 15 关、胜利和真实后续返回、战败重开、自动门锁、连通和绕行规则；再验证新旧大厅入口、PvP、2-2 萨满三波、触屏、两端联机。完成可回退提交，在用户规定的验收与上线节点前只在本地。
4. 本地运行：在候选仓库根目录执行 node tools/serve.js "<候选工作区绝对路径>"，此脚本监听 127.0.0.1:8765；已有服务则选择相同受控 loopback 端口隔离方案，勿对外开放。本地浏览器用 http://127.0.0.1:8765/?interactiveLobby=1&hqCampaignPreview=1；净化站按 X 选三章战役。旧回退菜单可用 interactiveLobby=0；不要用旧 UI 测试地址当作新大厅已接入的证据。运行 Node QA 需要本地 tools 下依赖：有本机缓存/已验证安装优先复用，设置 NODE_PATH 或 SOLO_PUPPETEER 指向该 puppeteer-core；Chrome 路径可按脚本变量配置。历史服务 58999 只是本机旧隔离入口，服务在也不是测试在跑。
5. 直接运行的 Node 校验：node tools/dungeon-map.cjs、node tools/dungeon-biome-floor.cjs、node tools/dungeon-progression.cjs。浏览器入口验证：node tools/hq-campaign-playable.cjs "http://127.0.0.1:8765/?interactiveLobby=1&hqCampaignPreview=1"；node tools/solo-shaman-heal.js "http://127.0.0.1:8765/"。战役回归 tools/solo-dungeon-campaign.cjs 的候选地址由脚本开头环境参数提供；房门边界 tools/solo-room-threshold-native.cjs；走位/闪避/碰撞/视角及成长脚本按 tools/solo-dungeon-*.cjs 自带本地参数运行。大量回归一律仅 loopback；QA 上报请求量与 Cloudflare 连接分别计数。

## 已取得的证据、缺口与验收

- 同一门锁修复运行树、种子 2、孙悟空，无位置/装备/伤害注入，从 1-1 到 3-6 一次不跳关自然通过。15 条逐关出口记录；3-5 真实 Boss 胜后最终 232.34/313 HP、82.125 EN、97 CR、一级背心、Q/E 第三级。证据在版本库 docs/master-development-status-report.md 的 26002b9 记录，原始日志 SHA-256 2F832FF6BD32B04783D9562D558FBABEB8B13F7A4E2AE7A7C6F89DDE6B857198（本机临时工作日志，先保留）。分支 4106689 只记第一章检查点，不应拿这个提交标题否定后续完整日志。
- 同一候选另跑 HQ 原生进出、走到净化站、选角、首次进房、取消退出保留局内状态、返回大厅恢复原站位。失败/重试证据包含夹具，不能称为自然败局端到端；一次自然胜利的日志只到 3-6 正常结算，未记录同局再回大厅。真正的用户试玩、手机、更多角色/种子和完整新外观联调尚未验收。
- 本次交接在 4106689 本机重跑了三套 Node 校验，全部通过：256 不重复的确定性布局和 64 组通行/门、15,000 主题关图和 60 组半径 17 的锁门样本、进度的所有权/叠加上限/6+3 槽位及替换/原生技能等级映射。均为单元或生成器测试，不等于自然实战。
- 门槛测试覆盖四向、门洞不误锁、房内触发、清场退出和 15,000 种布局/60 个锁门连通样本；不能把生成数算作实战场数。新的线上 2-2 反馈和检测到的 aa9ee63 修复缺失相吻合；已恢复原修复和原部署；恢复前的本地三波通过。当前证据不等于复现了 3247c58 的新崩溃。英雄长距离位移、多人房门和不同网络尚须专门覆盖。
- HQ 历史候选真实双端 FFA 回合/重连（07a0edc）、四端 2v2 及旧合作（b8c4dfb）；新三章多人并未通过同步、断线和奖励一致性终验。
- 首发边界：3 个完整主题（每章一主题）、15 关、每关 7–9 房、复用怪物与 Boss、完整大厅往返、基础成长经济、自然胜负/重开/结算。全量 21 主题、168 普通、126 精英、84 小 Boss、42 大 Boss 不阻塞首发。上一统计 15/55 样板、0/55 终验，不能把 15 关的单局跑通报为 15 项最终验收。
- 继续以 docs/pve-55-acceptance-status.md 的 55 项编号为唯一主键。P0（23）：1、2、3、4、5、7、14、15、16、17、18、20、21、34、35、36、37、38、39、40、41、42、43。P1（18）：19、22、23、24、25、26、27、28、29、30、31、33、44、45、52、53、54、55。P2（14）：6、8、9、10、11、12、13、32、46、47、48、49、50、51。Claude 成果未收到时明确写「Claude负责，等待最新进度同步。」保留文档与追踪表，按 Frank 的最新 90 分钟完整报告要求区分优先级、负责人、候选、实测、已上线和最终验收。

Latest production note: `cbfe48c` went public after this handover was sent (art-only over `67cb64f`; `67cb64f` is the fallback). No HQ/PvE runtime files were changed by the art release. Independent exact localhost replay of `3247c58` reproduced the shaman-heal `ReferenceError: h is not defined`; `67cb64f` and `cbfe48c` pass the 2-2 shaman and three-wave check. Claude's development baselines are unchanged.
