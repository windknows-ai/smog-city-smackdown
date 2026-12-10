# 交互大厅重构：场景设计与出图清单（Claude，12-10）

我（Claude）这个环境**不能生成图片**。下面是完整的场景设计和可以直接复制使用的出图提示词。
请用 ChatGPT / Codex 的图片功能按顺序生成，生成后把图片放到 `D:\Documents\smog-claude-pve\lobby\art\v3\`（文件名见每条），告诉我一声，我来切图、做碰撞、分层、动画并接进游戏。

## 1. 现在的问题（对照正式服截图）

- 每件家具是一张独立 PNG，视角、比例、光源方向各不相同，所以像"贴在地上"。
- 墙只有一圈描边，没有墙面高度和墙脚阴影；房间之间没有门框、台阶、地面材质过渡。
- 整张图一屏放下，人物很小，像在看平面图，不像在一个空间里走动。
- 文字标签浮在地上，代替了场景本身的辨识度。

## 2. 新做法

1. **先画一整张场景概念图**（所有建筑、家具、灯光一次画出，透视和光照天然统一）。
2. 用同一张图做"编辑"，去掉可交互物件，得到**底图**（地面+墙+固定装饰+烘焙好的阴影）。
3. 再用同一张图编辑出**前景遮挡层**（门拱、柱子、栏杆的前半部分，人物走到后面会被挡住）。
4. 可交互物件（传送门、竞技场门、终端、宝箱等）单独出图，**提示词里写明与概念图相同的视角和光源**，放在绿幕上，我用现有的 `keysheet` 工具抠图。
5. 游戏里：底图 → 物件和人物按 y 排序 → 前景层 → 动态光效（传送门旋涡、全息投影、蒸汽、灯光闪烁、NPC 待机动作）。碰撞按底图里的墙和家具描出来。
6. 世界尺寸放大到约 2.2 个屏幕，镜头跟随玩家，人物比例和地牢一致。

## 3. 布局（俯视斜 45°，南面是正门）

```
                 ┌──────────── 北 ────────────┐
   种子研究中心   │   PvE 地下城入口（大传送门，  │   PvP 竞技场入口
   （玻璃温室、   │   往下的台阶通向地下净化站）  │   （竞技通道、旗帜、
    培养舱）      │                              │    记分屏、观众光）
 ─────────────────┼──────────────────────────────┼──────────────────
   英雄殿堂       │      中央公共大厅            │   怪物档案馆
   （英雄雕像     │  （城市全息沙盘、环形长椅、   │  （标本柜、档案架、
    长廊，换英雄） │   挑高天窗洒下的光柱）        │   投影屏）
 ─────────────────┼──────────────────────────────┼──────────────────
   装备遗物收藏室 │   大厅服务台（前台、设置、    │   训练区
   （展柜、保险库 │   教程）  ── 南面正门 ──      │  （木人桩、靶场、
    门）          │                              │   护垫地板）
                 └────────────────────────────┘
```

- 联机通讯台取消作为入口；原来的通讯设备放在服务台旁边当装饰。
- PvE 入口：单人 Solo / 创建合作房 / 加入合作房 / PvE 准备。PvP 入口：创建 PvP / 加入 PvP / FFA / 2v2 / 现有房间规则。快捷菜单保留快速加入房间。
- 视觉中心：中央全息沙盘 + 北面传送门（一条明显的中轴动线：正门 → 沙盘 → 传送门）。

## 4. 统一画面规范（每条提示词都带）

> 2D game environment art, three-quarter top-down view at about 45 degrees, orthographic projection with no perspective distortion, semi-realistic hand-painted style with crisp clean edges like a premium mobile action RPG, warm brass and dark teal palette, soft warm lamp light from the upper left plus cool teal holographic glow, consistent soft contact shadows under every object, no text, no letters, no UI, no characters unless asked.

主题：**高级科技英雄基地 × 温馨 RPG 冒险者公会**（黄铜、深青金属、暖木地板、绿植、全息屏、蒸汽管道；雾霾城的空气净化主题）。

## 5. 出图清单与提示词

### A. 整体概念图 → `concept.png`（横版，约 2960×1720）

```
2D game environment art of a hero headquarters lobby seen from a three-quarter top-down view at about 45 degrees, orthographic projection, semi-realistic hand-painted style with crisp clean edges like a premium mobile action RPG. Theme: a premium sci-fi purification agency headquarters combined with a cozy RPG adventurers' guild hall, in a polluted steampunk-modern city. Materials: polished brass, dark teal metal, warm oak wood floors, stone tiles, glass, green plants, glowing teal holograms, steam pipes. Layout as one continuous building with real walls of visible height, door frames, steps and floor material transitions: north center a large circular purification portal with a swirling teal vortex framed by a brass arch, with stairs going down to an underground station; north-east an arena tunnel entrance with orange warning lights, banners and a scoreboard; north-west a glass greenhouse seed laboratory with growth tanks and plants; center a large round atrium with a holographic city map table, a circular bench and a skylight casting a beam of light; west a hero hall gallery with heroic statues on pedestals and lockers; east a monster archive with specimen cabinets, filing shelves and a projection screen; south-west an equipment and relic vault with display cases and a heavy vault door; south-east a training yard with wooden training dummies, target boards and padded floor; south center a reception service desk near the main entrance double doors. Furniture placed naturally along walls with room to walk, every object grounded with soft contact shadows, warm lamp light from the upper left and cool teal glow from holograms, gentle atmospheric haze, no text, no letters, no UI, no people.
```

### B. 底图（去掉可交互物件） → `base.png`（对 A 做图片编辑，同尺寸）

```
Edit this image: remove the portal vortex, the arena gate doors, the holographic map table, the hero statues, the specimen cabinets, the relic display cases and vault door, the training dummies, the reception desk, all benches and all loose furniture. Keep every wall, floor, step, door frame, window, skylight beam, wall lamp, pipe and plant pot exactly where they are, with the same lighting and colors. Fill the cleared floor naturally with the matching floor material and keep a faint ambient occlusion where objects stood. No text.
```

### C. 前景遮挡层 → `foreground.png`（对 A 编辑）

```
Edit this image: keep only the parts that should appear in front of characters walking behind them — the front faces of the south walls, the lower halves of pillars, front railings, the front edge of the portal arch and door frames, hanging plants and the front rim of the atrium bench. Make everything else pure bright green (#00FF00). Same size and position, same lighting, no text.
```

### D. 可交互物件（每件一张，绿幕） → `obj-<名字>.png`（约 1024×1024）

通用前缀（每张都加在最前）：

```
Single game prop on a flat pure green background (#00FF00), three-quarter top-down view at about 45 degrees, orthographic, semi-realistic hand-painted style with crisp clean edges like a premium mobile action RPG, warm lamp light from the upper left, cool teal accent glow, a soft contact shadow directly under the prop, centered, whole object visible, no text, no letters, no characters.
```

| 文件 | 物件描述（接在前缀后） |
|---|---|
| obj-portal.png | A large circular purification portal: brass arch frame with rivets and pipes, teal glass panels, an empty dark center where the vortex will be animated, stone steps leading down in front. |
| obj-portal-vortex.png | Only a swirling teal energy vortex disk, glowing, seen at the same 45 degree angle, soft edges, on pure black background instead of green. |
| obj-arena-gate.png | An arena tunnel entrance: heavy hexagonal blast doors with orange warning lights, two banners, a small scoreboard screen above. |
| obj-holo-table.png | A round brass holographic map table with a glowing teal miniature city hologram floating above it, small control screens around the rim. |
| obj-hero-statue.png | A heroic bronze statue of a generic adventurer in a dynamic pose on a stone pedestal with a small brass plaque (blank). |
| obj-hero-locker.png | A row of three tall brass-and-teal hero equipment lockers with glass doors and soft inner light. |
| obj-seed-tank.png | A tall glass growth tank with a glowing green seedling inside, brass base and copper pipes. |
| obj-specimen-cabinet.png | A wide glass specimen cabinet with jars of strange pollution creatures and labels without text, wooden frame. |
| obj-archive-screen.png | A standing projection screen terminal showing a monster silhouette hologram, brass stand. |
| obj-relic-case.png | A glass display case on a wooden plinth holding a glowing relic gauntlet, soft inner light. |
| obj-vault-door.png | A heavy round steel vault door set in a wall section, brass wheel handle, slightly open with warm light inside. |
| obj-training-dummy.png | A wooden training dummy on a metal spring base with straw padding and leather straps. |
| obj-target-board.png | A round archery and blaster target board on a wooden stand. |
| obj-service-desk.png | A curved reception desk in oak and brass with a desk lamp, a small hologram screen and a bell, an old communications radio set at one end. |
| obj-bench-round.png | A curved padded leather bench section in dark teal with brass feet. |
| obj-plant.png | A large potted plant in a brass planter. |
| obj-steam-vent.png | A floor steam vent grate with pipes (steam will be animated). |

### E. NPC（每个一张，绿幕，站姿 + 待机第二帧） → `npc-<名字>-a.png` / `-b.png`

前缀同 D，把 "Single game prop" 换成 "Single game character, full body, standing idle"：

| 文件 | 描述 |
|---|---|
| npc-receptionist | A friendly receptionist in a teal and brass uniform with a headset (b: waving one hand). |
| npc-scientist | A seed researcher in a lab coat holding a clipboard (b: looking at the clipboard). |
| npc-archivist | An elderly archivist with round glasses holding a thick book (b: turning a page). |
| npc-trainer | A muscular combat trainer in sportswear with arms crossed (b: pointing forward). |
| npc-quartermaster | A quartermaster with a leather apron and a monocle polishing a relic (b: holding the relic up). |

## 6. 我接下来会做的（不等图片也能做）

- 新大厅的空间结构、相机跟随、碰撞、y 排序和前景遮挡的代码框架，先用占位图跑通。
- 入口整合（取消通讯台入口；PvE / PvP 两个入口的菜单），保留全部现有功能。
- 大厅 ↔ 地牢页内切换（同时降低 CDN 请求）。
- 图片到位后：抠图、对位、碰撞描边、灯光与环境动画，再用真实截图迭代。
