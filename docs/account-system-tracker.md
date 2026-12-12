# Smog City Smackdown：账号、云存档及跨设备任务清单

核对日期：2026-12-11（多伦多）。以正式版本 0afb193 隔离开发。原 PvE 55 项保留，不改编号；这个清单单列。前端、账号 UI、移动端由 Claude；Frank 转交接口。后端、数据和验证由 Codex。

## 基础设施实查

| 项目 | 已核到 | 未核到／不能推断 |
| --- | --- | --- |
| Vercel | 当前正式包为静态 HTML/JS/CSS，带版本化 CDN；仓库未发现 Vercel 账号 API | 当日使用量／剩余额度未能从账单后台核实。12 月 9 日用户报告的 806,000/1,000,000 是历史，不当成当前读数。 |
| Cloudflare | relay/wrangler.toml 只绑定 ROOMS；Room 是 SQLite 类型 Durable Object，处理房间信令、presence 和 WebSocket 休眠。现有对局主要走 WebRTC；TURN 仍沿用原服务。 | 代码没有新的账户数据库、D1/KV 绑定或玩家永久表；不代表账号控制台没有其他服务。当前 Worker/DO 使用量未核到。 |
| 联机身份 | 连接 peer ID 和房间代码用于房间；现有连接 ID 可由客户端请求，不能作账号的认证主体。局内结算主要依赖房间主机。 | 现在不能从房间代码或昵称认定本人，也不能把私人房或主机自行报告当正式战绩。 |
| 浏览器 | 旧 ssm_run（v1）、ssm_meta（seeds/lv）、ssm_run_best、ssm_solo 及模式命名空间；ssm_set、ssm_lang、ssm_diff、ssm-lv-done；大厅角色存本地、位置存会话；ssm_hq_records_v1 存怪物 seen/kills 与拾取。 | 未找到生产使用 IndexedDB 作为游戏永久库，也未发现正式邮箱身份接入。上述老数据都可由客户端修改，不用于权威结算。 |

只用了只读项目检查；没有读取玩家邮件、密码、密钥或账户名单。最新使用量需要业主在 Vercel Usage、Cloudflare Workers & Pages > Metrics 与 Durable Objects 指标查看或授权只读访问；不从公开网页猜测项目实际用量。

## 技术选型与上线前配置

先用 Supabase Free 测试项目验证 Auth/Postgres，客户端直接走 Auth 和 RPC，不让每个账户请求额外打 Vercel CDN 或实时房间 Worker。仍沿用现有 Cloudflare 联机；不要把 DO 当跨账号永久存档数据库。如果数据库规模或费用不适合，再评估 Cloudflare D1 加外部认证的组合。D1 免费参考 500 万行读/日、10 万行写/日、总 5 GB；D1 不提供邮箱密码验证，拆分两个服务会增加跨服务身份和备份复杂度。当前阶段未创建云项目、未采购、未设置生产密钥。

业主配置顺序（待确认后在测试项目进行）：
1. 建独立 Supabase Free 测试项目，建议选靠近目标用户的区域；提供项目 URL 和 publishable key，不需要发送任何管理员密钥进聊天。
2. 开启 email confirmation、审批测试/正式回调白名单、配置并实测邮件验证及重置。Supabase 内建邮件限制每项目 2 封/小时且只发团队成员，不能用于公开注册。可信自有域名、已授权 DNS 和批准的 SMTP 供应商是公开注册门槛；例：[Resend Free](https://resend.com/pricing) 每日 100 封，月限额以选定套餐为准。没有域名时先做团队测试或本地邮件，不擅自购域名。
3. 在测试库应用 migrations；不在正式库盲跑。配置服务端邮件限流、回调、会话过期、日志去敏。Free 没有 Pro 的托管备份保障，做加密逻辑导出、分权访问和定期恢复演练；备份不可上传到公共仓库，保存期限和删除政策上线前确认。
4. 给两个测试账号做注册/确认、登录、重置、过期、注销、删除和两浏览器/设备验收。通过前仍显示游客模式，不开放强制注册。

## 资源估算（规划模型，不是账单）

假设每位日活：2 次登录/恢复，合计 4 次数据快照读；8 次写入（1 次设置或资料、6 次压缩安全点或批次、1 次结算批准后写），取读回包 4 KiB、写回包 1 KiB，即 24 KiB/人/天应用数据下行，不含 Auth、HTTP 开销、初次资产、数据库内部行访问和备份。实际测试第一阶段 AccountV1 较小；这里为未来阶段估算上限前的基准，不开放逐帧上传或常驻轮询。

| 日活 | 应用读/日 | 应用写/日 | 30 天下行（十进制 GB） | 单人及留存估算 |
| --- | ---: | ---: | ---: | --- |
| 100 | 400 | 800 | 0.074 | 资料与小档案 2–6 KiB；每安全点目标 8–16 KiB |
| 1,000 | 4,000 | 8,000 | 0.74 | 同上；保留最新及最多两个可回溯检查点 |
| 10,000 | 40,000 | 80,000 | 7.37 | 三个 12 KiB 检查点约 369 MB，再加账户、索引及账本；可能超过免费上限 |

每项应用写可能修改多行或索引；不是承诺每写恰好一行。如果选 DO/D1，要实测每事务写入行数（例如每次 3 行，10,000 日活约 24 万行/日，已超过 10 万免费写额度）。数据库失败要提示离线继续游客或稍后重试，不能吞掉账户进度。按容量做 60/80/95% 预警，保留旧资产版本，绝不每帧写入。

- [Supabase Free 与 Pro](https://supabase.com/pricing)：50,000 MAU、500 MB DB、5 GB 非缓存 egress/月（另 5 GB 缓存，不当作私有进度可用）；低活跃可能暂停。Pro 从 US$25/月起，含 8 GB DB、250 GB egress、托管每日备份 7 天；超额及 SMTP 独立计费。折算 10,000 日活并非免费承诺。
- [Cloudflare Workers/DO](https://developers.cloudflare.com/workers/platform/pricing/)；[Cloudflare D1](https://developers.cloudflare.com/d1/platform/pricing/)。Worker Free 100,000 请求/日；DO 还有独立请求、时长和 SQLite 行配额，按账号现有联机与后续功能合计验证。
- [Vercel Hobby](https://vercel.com/docs/plans/hobby)：按官方当前介绍约 1M Edge Requests/月；应用部署继续保留 CDN 优化，不拿高频测试打生产。具体账单以账号为准。
- [Supabase Auth SMTP](https://supabase.com/docs/guides/auth/auth-smtp)、[备份](https://supabase.com/docs/guides/platform/backups)。

## 分阶段、权限与验收记录

| 阶段 | 当前实装／验证 | 剩余与发布门槛 |
| --- | --- | --- |
| 1 账号与独立档案 | 两份 SQL migration：验证身份、独立 UUID 档案、修订号、4 项共享偏好；两个测试身份隔离及匿名/未验证拒绝在 PostgreSQL WASM 通过 | 测试项目、SMTP、完整 Auth 注册/登录/确认/重置/登出/删除；真实两账号、浏览器/设备；公开隐私说明与备份恢复 |
| 2 永久进度和收藏 | 游客版本 1 只迁移四项无经济价值设置：预览、确认、CAS、防重复；永久经济写入未开放 | PlayerProgress、PlayerResources、RewardTransactions、MonsterCollection、RelicCollection、CharacterStats、Achievements；服务端事件与稳定内容 ID；权威 PvP 历史 |
| 3 Solo 检查点 | 只有接口和权限设计 | ActiveRun、RunCheckpoint、RunEvent、lease fence 与安全恢复、战败封存、装备/技能等级、旧档升级测试；现有未上线遗物不被激活 |
| 4 联机身份 | 已核出现有房间通信与认证缺口；未改 relay | 按短时授权房间会话绑定真实 ID 与游客临时身份、断线恢复；私人房和权威战绩分离 |
| 5 安全／性能／迁移验收 | A/B SQL 隔离、旧设备冲突和重复导入回归已过 | 真实权限与多设备竞态、断线重试、PvE/PvP 隔离、邮箱限流、防作弊、数据删除、备份恢复、压力测试 |

### 后续数据边界与防作弊

- 永久表按账号 UUID 分区或索引；Run 用独立 UUID 与 schemaVersion/contentVersion/mapVersion。目录用已有稳定 ID，不用可编辑的展示名称。保持旧版解析器兼容窗口，迁移只向前、在测试库验证和备份后再应用。
- 收益事件用 (run_id,event_id) 唯一约束，余额、领过的奖励、活动状态和事件流水在同一事务提交。重复请求返回已记录结果；事件的来源、身份、归属、服务器版本和参数边界要验证。
- 同一 Run 写入只接受当前 lease fence 和 revision；接管立即使旧设备权杖版本失效。已结束的 Run 永不复活；正常断网不等于战败，恢复以最后安全检查点为准。房间开箱/购买/结算不能靠载入回档重复。
- 服务端可以验证归属、合法内容、事件唯一性、消费余额、阶段顺序；现有客户端战斗不能可靠证明所有击杀、移动和操作。可信奖励必须来自服务端可验证事件或权威会话，不让未知客户端历史变成种子、装备或竞技成绩；未完成权威验证前相应云端写入口保持关闭。
- PvE 局内属性和永久成长不进 PvP 状态；对局主机的自行报告不作为公开竞技成绩，私人房数据单列／不计正式榜；暂不加排位系统和付费资源。

后端接入：[account-system-api.md](account-system-api.md)。未上线、未动现有角色/正式服、不改变 Claude 的分工。
