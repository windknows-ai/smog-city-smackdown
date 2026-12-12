# 账号系统前端（Claude，2026-12-12）

分支 `feat/claude-account-ui`（基于 Codex 的 `feat/account-backend-v1` / 5ee84d3）。只做前端，后端以 `docs/account-system-api.md` 为准，没有另写后端。

## 文件

| 文件 | 作用 |
|---|---|
| `lobby/account-config.js` | **唯一需要后端/业主填的地方**：`window.SMOG_ACCOUNT_CONFIG = {url, publishableKey, redirectTo}`。只放项目 URL 和 publishable key。留空 = 账号服务"尚未开放"，所有人以游客游玩。 |
| `lobby/account-api.js` | 接口适配层 `window.SmogAccount`。UI 只调用它。内部用官方 supabase-js（有配置时才加载；默认从 esm.sh，可用 `sdkUrl` 改成自托管文件）。 |
| `lobby/account.js` | 全部账号界面 `window.SmogAccountUI`：大厅右上角玩家徽章、"玩家档案"全屏界面（总览 / 战绩 / 收藏 / 成长 / 账号）、登录注册等弹层。 |
| `lobby/account.css` | 样式，沿用大厅弹窗的金边 + 深青玻璃风格；电脑 / 平板 / 手机横屏 / 手机竖屏四套布局。 |
| `lobby/hub.js` | 只加了 7 处挂钩（见下）。 |
| `tools/account-ui-shots.cjs` | 截图 + 交互检查：各尺寸各页面截图、输入框打字不被大厅按键吃掉、Esc 能关。 |

## 大厅里的入口

- **入场登记（强制）**：每次打开游戏、进入大厅时，没登录就先弹全屏"入场登记"，没有关闭按钮，Esc 和大厅按键都不起作用，必须选 登录 / 注册新账号 / 以游客身份进入。去登录后又关掉档案（没登成）会再弹回来；选了游客则本次不再弹，徽章上一直有发光的"登录"按钮。账号服务没配置时登录/注册按钮是灰的并写明原因，只能游客进入。
  - 想彻底去掉游客入口：在 `lobby/account.js` 的 `showGate()` 里删掉 `bGuest` 那一行即可（建议等后端上线稳定后再做，否则服务一出问题玩家就进不了游戏）。
  - 自动化测试浏览器（`navigator.webdriver`）默认跳过登记，保证旧测试不受影响；`?accountGate=1` 强制显示，`?accountGate=0` 强制跳过。测试：`node tools/account-gate.cjs <url>`。
- 右上角玩家徽章（头像 + 昵称/游客 + 云端状态），点开玩家档案。手机上只显示头像。
- 大厅服务台：原来直接进设置，现在先弹一个窗：玩家档案 / 设置 / 教学。
- 快捷菜单多一项"玩家档案"。
- 净化传送门：在"开始单人地下城"（= 新游戏）下面加了"继续上一次 Solo"。云端存档接口没有之前一直是灰的，并写明原因。

## 已接上的真实接口（account-system-api.md §1、§2）

注册（含待验证页、重发邮件）、登录、邮箱验证回调（PKCE，邮件链接回来自动打开档案）、忘记密码、重置密码（只在 PASSWORD_RECOVERY 会话里出现）、登出（`scope:'local'`，只退本设备，不清游客数据）、`account_v1_get / setup / update`（带 revision，冲突时弹"另一台设备改过了"让玩家选）、`account_v1_guest_preview / apply`（建档后弹出，两列对比四项设置，玩家确认才导入）。
错误按 SDK 的 status/code 映射成固定中文/英文提示，不显示服务端原文；登录失败统一"邮箱或密码不正确"，注册遇到已存在邮箱也只提示"请查收邮件"，不暴露邮箱是否注册过。401 自动刷新一次会话，仍失败回到游客。

## 还没有接口、界面先做好、不造数据的部分（§3）

PvE 通关记录、PvP 历史战绩、角色使用统计、永久成长、继续上一次 Solo、账号删除。
`SmogAccount.progress() / matches() / collections() / activeRun() / deleteAccount()` 目前固定返回 `unavailable`，界面显示"登录并在云端记录开放后开始记录 / 云端记录即将开放"。Codex 上线对应接口后，只需要在 `account-api.js` 里把这几个函数改成真实调用，返回的数据形状参考文件末尾 `DEMO_DATA`（可以按真实接口调整，UI 里对应的渲染函数是 `records()`、`growth()`、`runCard()`）。
账号删除按钮保持灰色并写明"等隐私和备份政策确认后开放"。

## 游客数据

只读本机已有的：怪物遭遇/击败（`ssm_hq_records_v1`）、获得的物品、种子余额（`ssm_meta`）。界面上一律标"本机记录"，不会冒充账号数据，也不会上传。导入账号只允许四项设置（语言、音量、屏幕震动、伤害数字），和后端白名单一致。

## 设计预览（演示数据）

`?accountDemo=1`：用一份示例数据把所有页面填满，方便看设计。顶部有粉色斜纹横幅"演示数据（仅供设计预览）· 不是真实账号"，每张卡片标"示例"，所有保存操作都会被拒绝，不写任何存储，不连后端。没有这个参数时永远不会出现。

## 测试

```
node tools/account-ui-shots.cjs http://127.0.0.1:8776/ shots/account
```
通过标准 `PASS`，截图在 `shots/account/`。
回归：allsk（51 英雄 0 问题）、coopnet、hq-e-interact、no-classic-adventure、touch-controls 通过。
`interactive-lobby`、`hq-first-release-navigation`、`hq-campaign-playable` 在原版 5ee84d3 上就以同样的断言失败（测试本身过时，例如还在找"创建 PvP 房"），不是这次改动造成的。

## 接真实后端时要做的

1. 在 `lobby/account-config.js` 填测试项目 URL、publishable key、`redirectTo`（必须在 Supabase 回调白名单里）。
2. 如果不想从 esm.sh 加载 SDK，把 supabase-js 的 UMD 文件放进仓库，在 config 里写 `sdkUrl`，或先用 `<script>` 加载让 `window.supabase` 存在。
3. 用两个测试账号走一遍：注册 → 邮件验证 → 建档 → 导入设置 → 改昵称头像 → 另一浏览器同时改（看冲突弹窗）→ 忘记密码 → 重置 → 登出。
