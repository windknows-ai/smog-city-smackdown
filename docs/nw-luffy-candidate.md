# Monkey D. Luffy — authored expansion candidate

Opt in only at http://127.0.0.1:53190/?newKits=luffy from the original 51 baseline `79025df`. Toggle off is original 51, no deployment or stable integration. Linked rooms use an isolated name; unchanged wire schema.

| Slot | Play | Clean neutral HP | Energy | Cooldown |
| --- | --- | ---: | ---: | ---: |
| Q 橡胶拉手 | Select an anchor; actual reel motion contacts each fighter once | 5.6 | 0 | 7 s |
| E 橡胶反弹炮 | Directional knockback; recent real recoil distance extends once | 7 | 0 | 8.5 s |
| R 橡胶气球 | Inflated player silhouette, 12 HP shield and local burst | 2.8 | 0 | 11 s |
| F 拔地盖章 | Local PvP anchor stage; repeat F for fixed stomp or forward-held pull-and-stomp | 12.6 | 50, only at anchor | 14 s |
| I 四档弹跳人 | Pay on transform, +12 shield, two input-directed bounces and optional formal final punch before 4 s expiry | 23.8 | 100 PvE / 120 PvP, once | 6 s from transform |

The authored 155 I draft price is preserved here as source intent; candidate uses the baseline-calibrated curve. Form expires or cancels on forced knocked-down/held states without refund. The first two I recasts move only. Only the offensive recast acquires and pins targets in its PvP strike footprint; no PvE world hold, no newcomers or independent-guard bypass. Paused inputs cannot create another attack. F preserves space-based escape but ignores only dash i-frames. The 20% incoming shot passive is applied after the baseline per-cast cap and before shield settlement, only on a qualifying HP/shield loss, once per 480 frames.

**Run:** Start `node tools/nw-luffy-serve.js` from this worktree and configure Puppeteer in NODE_PATH. Suites `nw-luffy-training.js`, `nw-luffy-online.js`, `nw-luffy-pve.js`, `nw-luffy-original-regression.js`. Linked tests use real keyboard input in separate browser contexts, neutral Bolt. PvE uses ordinary live Goblin, flying Drone altitude miss, F/I live bosses and a moving projectile while the attack executes. Training demonstrates F timing/choice/independent protection, the outside late entrant exclusion, resource settlement, real knockback increasing E reach from 132 to 179 px, and projectile loss 16→20 then 16 after the gate resets. Original roster sampled on/off retains established protections + economics. No physical handset, outside-human PvP, full campaign or deployment/final acceptance.

**Art evidence:** `node tools/nw-luffy-visual.js` verifies 23 image decodes and 11 actual render frames, including painted arm, fist, air recoil, inflation, foot hook and transformed release. Visual review corrected an initial detached duplicate limb and a legacy shield circle without changing gameplay. `node tools/nw-luffy-compact.js` records both Chinese cast titles at 430×932 emulation. `node tools/nw-luffy-ci.js --linked` runs all six suites. Screenshots are saved as temporary paths `nw-luffy-*.png`; visual scans with human device and release validation remain distinct and unclaimed.
