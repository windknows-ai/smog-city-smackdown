# Smog City Smackdown：账号 API 与 Claude 前端交接

状态：**本地数据库原型，非线上接口。** 这份文档区分已经实现的数据库 RPC、拟接入的成熟 Auth 服务，以及尚未实装的游戏数据。前端由 Claude 负责；Frank 转交本文档，不依赖 Codex CLI。

## 1. 接入和权限

建议首版：独立 Supabase 测试项目提供 Auth 与 PostgreSQL。正式配置未经批准不创建。现有 Vercel 继续静态托管，Cloudflare Worker/Durable Objects 继续联机，不把大厅移动和战斗帧写入数据库。客户端只使用项目 URL 和 publishable key；后者不是账号权限。调用账户 RPC 时附带 Supabase 会话的 Bearer access token。不要把 service-role、数据库或邮件凭据交给前端、日志或 Git。

所有 RPC 从服务端已验证的身份取得不可变 UUID，不接收 client userId；要求邮箱已确认。私有表不授予 anon/authenticated 直接读写。昵称不是身份，也不唯一定义账号；UI 用文本节点显示昵称，不能插 HTML。头像是内置 ID，不接受外部 URL。同一浏览器的本地游客档案在登录/退出前后保留；账号缓存按 UUID 隔离，退出时清除当前账号缓存，不清游客数据。

### 托管身份接口（供应商配置和端到端测试尚未完成）

使用官方 @supabase/supabase-js，不自建密码散列或签发 JWT。先在独立测试项目开启 Email confirmations、限制确切重定向地址、配置限流和发送验证/重置邮件的 SMTP。上线前确认会话续期、登出、短寿命 access token、撤销 refresh token 和 CSP；不保证已签发 JWT 会在普通登出的瞬间失效。

| 功能 | 方法／调用 | 参数与成功返回 | 权限／状态 |
| --- | --- | --- | --- |
| 注册 | POST /auth/v1/signup；auth.signUp | email、password、获准的 emailRedirectTo；可能返回 user 但 session 为 null | 匿名；显示待验证，不提前初始化档案 |
| 邮箱验证 | auth.verifyOtp 或 PKCE 回调 auth.exchangeCodeForSession | 按已批准模板使用 token_hash/type 或一次性 code；得到会话 | 不自己验证/记录链接；过期、已用分别提示重发 |
| 登录 | POST /auth/v1/token?grant_type=password；auth.signInWithPassword | email、password；session/access token | 匿名；统一的失败信息，不枚举邮箱 |
| 当前用户 | GET /auth/v1/user；auth.getUser | 校验后返回 provider user；该数据不用于公开档案 | 需会话；身份错误或过期时进入重新登录 |
| 忘记密码 | POST /auth/v1/recover；auth.resetPasswordForEmail | email、获准的 redirectTo；显示统一结果 | 匿名；遵循服务端限流，429 不循环重试 |
| 重置密码 | PUT /auth/v1/user；恢复会话内 auth.updateUser | 新密码；成功后退出其他会话策略待端到端验证 | 仅从有效恢复流程进入，不能把界面提示当验证 |
| 登出 | POST /auth/v1/logout；auth.signOut | 清理当前会话；明确本设备/全部设备的 scope | 不清游客档案；清理当前账号本地缓存 |
| 账号删除 | 预留 POST /account/v1/deletion | 重新验证身份、一次性确认；清楚说明影响且不公开邮箱 | **未实装**；真人测试、隐私和备份留存策略过关后再打开 |

Auth 错误从 SDK 读取稳定的 status/code，不直接展示服务端原文。邮箱、密码、token、恢复链接不进埋点。验证回调白名单不接任意 return URL；若后续加 Cookie/BFF，要求 HttpOnly、Secure、SameSite 和 Origin/CSRF 检查。首版 RPC 是 Bearer，不依赖跨站自动附带 Cookie。

## 2. 已写好并通过本地 SQL 测试的 RPC

统一 POST /rest/v1/rpc/{name}，JSON；匿名拒绝。档案回包的 revision 为十进制字符串，不转换为 JS Number；schemaVersion 当前为 1。设置另有设备私有部分，画质、触控布局、上次大厅坐标不在本版云同步。

| RPC | 请求参数 | 返回 / 并发处理 |
| --- | --- | --- |
| account_v1_get | {} | AccountV1 或 null；未初始化。纯读取。 |
| account_v1_setup | p_nickname, p_avatar_id | AccountV1；重复请求返回首次成功的档案，不覆盖。 |
| account_v1_update | p_expected_revision, p_nickname, p_avatar_id, p_language, p_volume, p_screen_shake, p_damage_numbers | {status:"saved", account}、{status:"conflict", account} 或 {status:"not_initialized"}。conflict 时展示服务端版本，只在玩家确认后用新 revision 修改。 |
| account_v1_guest_preview | p_version:1, p_settings | {status:"preview" 或 "already_imported", revision, current, incoming}，或 not_initialized。只读；将当前与拟导入设置并排显示。 |
| account_v1_guest_apply | p_version:1, p_settings, p_expected_revision, p_confirm:true | {status:"imported" / "conflict" / "already_imported", account}，或 not_initialized。事务内校验版本、归属、单次标记和 revision；不手动静默重试冲突。 |

AccountV1 示例：

    {"schemaVersion":1,"userId":"<uuid>","nickname":"Ranger","avatarId":"leaf","registeredAt":"<ISO time>","lastLoginAt":null,"revision":"2","updatedAt":"<ISO time>","settings":{"language":"zh","volume":7,"screenShake":true,"damageNumbers":true}}

昵称 2–24 字符（去边缘空格，拒绝控制字符和尖括号）；avatarId 仅 default、leaf、bolt、flask、star；language 仅 en/zh，volume 为 0–10 整数。设置键精确匹配：language、volume、screenShake、damageNumbers。没有任意 JSON 写入口。其他语言、键位、分轨音量、移动操作偏好需适配实际实现再扩字段，不能凭空显示已同步。

前端示例（发版前仅供测试项目；使用固定项目配置，不从 URL 参数取项目域名）：

    const { data: before, error } = await supabase.rpc('account_v1_get')
    if (error) return showAccountError(error)
    const { data: result, error: saveError } = await supabase.rpc('account_v1_update', {
      p_expected_revision: before.revision, p_nickname: nickname, p_avatar_id: avatarId,
      p_language: 'zh', p_volume: 7, p_screen_shake: true, p_damage_numbers: true
    })
    if (saveError) return showAccountError(saveError)
    if (result.status === 'conflict') showConflict(before, result.account)
    else if (result.status === 'saved') renderAccount(result.account)

迁移：仅从旧 ssm_lang/ssm_set 映射四项偏好，先调用 preview 再由玩家点确认；拒绝任何附带金币、种子、遗物、胜负、Run 或不认识的字段。不删除原游客档案。对未经认证的历史，目前只能保存在设备上；将来可独立展示为未验证历史，不能转换成权威奖励。错误 code：42501（登录或邮箱验证问题/权限拒绝）、22023（输入或版本不支持）、429（供应商限流）；401 会话过期时允许刷新一次，仍失败则登录。冲突等为业务 status，不靠 HTTP 200 判断写入成功。

## 3. 后续接口范围（未实装，不允许前端启用）

接口命名拟定，最终由 Frank 确认规则；调用参数中不接受指定账号，全部私有、经验证身份。以下不是可调用端点。

| 接口 | 请求／预期返回 | 验证与并发 |
| --- | --- | --- |
| GET /account/v1/progress | 返回章节、成绩、种子、解锁、成就、统计的分页快照与 revision | 永久余额只读；奖励由校验后的服务器事件写入 |
| GET /account/v1/collections | kind、cursor；稳定内容 ID、首次验证获得、已验证计数 | 图鉴展示不解锁，收藏不赋予下局装备 |
| GET /account/v1/matches | mode、cursor；各角色及比赛事件的独立统计 | 仅权威比赛；私人房另列非竞技统计，不增排位 |
| POST /account/v1/runs | contentVersion、合法 heroId、requestId；返回 runId、server seed、leaseFence、revision | 唯一有效 Run；同一 requestId 重试给原结果 |
| GET /account/v1/runs/active | 返回最新安全点和恢复位置 | 不恢复任意战斗帧 |
| POST /account/v1/runs/{id}/takeover | expectedRevision、设备接管确认；返回新 leaseFence | 事务增 fence；旧设备所有后续写拒绝 |
| POST /account/v1/runs/{id}/checkpoint | eventId、leaseFence、expectedRevision、已验证事件引用 | 原子保存安全点；禁止客户端用完整状态提交自选余额或奖励 |
| POST /account/v1/runs/{id}/finish | eventId、leaseFence、合法结算引用；返回已完成状态和冻结 revision | 事务：active→completed 或 defeated，和永久奖励账本同一次写；不可逆回 active |
| POST /account/v1/rooms/session | 房间代码、请求角色；返回短时限房间会话 | 把登录身份绑定到房间／连接，旧昵称及 room code 不作身份；游客用短时签名身份 |

建议错误：401 未认证、403 归属/权限错误、409 revision 或 lease 冲突、410 已结束、422 无效事件/版本、429 限流；错误不带其他玩家数据。接管失败允许只读重查。服务器时钟用于过期和审计，不用于判定“哪个客户端时间更晚”。

## 4. 回归门槛

本地：

    npm ci --prefix tools/account-tests --ignore-scripts --no-audit --no-fund
    node tools/account-tests/profile.integration.cjs

PGlite 是实际 PostgreSQL WASM。该测试仅用测试身份声明代替供应商 Auth，并不测试密码储存、邮箱、真实 token 或浏览器。已测 A/B UUID 隔离、未验证和匿名拒绝、禁止直接表访问、重复初始化、过期 revision、改名 ID 不变、偏好预览/确认/防重复、数据库删除级联；不证明删除界面或真实 Auth 已完成。真实验收需独立项目、两个账号、两浏览器/设备和邮件收件验证，再走密码恢复、过期/撤销、同步与删除流程。

参考：[Supabase Auth](https://supabase.com/docs/guides/auth)、[认证限流](https://supabase.com/docs/guides/auth/rate-limits)、[邮件配置](https://supabase.com/docs/guides/auth/auth-smtp)。
