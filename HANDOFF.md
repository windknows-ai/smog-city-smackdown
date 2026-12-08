# 交接记录

## 2026-12-08　职业平衡与 Solo

- 职业系数取选人页的同一份职业数据，hitPvP 和 mkSrc 应用伤害与上限，居里辐射也应用系数。纯输出 PvP 保留一个功能槽，Q/E/R/F 的其他技能按普通输出命中结算。
- pinE 负责从减速改来的短禁锢。持续区域对同一目标只触发一次，附带命中的控制走命中判定。pvpRound 清理旧区域、建筑和投射物。
- 辅助保证两个能作用于队友的基础技能，详见 BUGS.md。Solo x-4 奖励通过 RUN.eliteBless 保存，从同一随机种子重建候选项，选完进入 x-5。
- 回归入口为 tools/roles-solo.js、tools/roles-batch1.js、tools/parry.js 和 AGENTS.md 中的联机检查。职业比例和控场效果已有浏览器验证，真人对局胜率仍待积累。
