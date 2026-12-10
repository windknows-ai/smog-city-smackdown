# Picasso and Darwin R combat labels in Chinese

Baseline 51cd069. This change adds 11 exact Chinese dictionary entries for existing palette and adaptation labels (all shown modes), using the existing localized element names. Does not alter the EN text, state, mechanics, wire messages, code that emits the status, or assets. Not deployed.

Actual QWERTY R input as guest in linked Chromium rooms, separate host/guest contexts:
- Before in Chinese mode both real canvases drew Picasso "PALETTE: BLUE", Darwin "ADAPTED: PHYSICAL".
- After both real canvases drew "调色盘：蓝色" and "已适应：物理", with the same painted pose and field. English-mode candidate replay drew the original English text again.
- These assertions intercept the native canvas draw call after localization (not the untranslated message input). Each host accepted exactly one cast from the guest, both casters recovered to idle and the paired fixture HP finished 650/650; no page exceptions in any of six rooms. Captured corresponding before/after PNGs.
- A separate runtime-locale test evaluated all 11 keys, confirming Chinese contains local-script words and no unlocalized Latin words and every English output is byte-equal to its existing key.
- Native linked SHA-256 Chinese before F12BCDCA8A8A2CFC99FE6E00558B1FDEF3AAFF6EBE61A2B40FC13840AF37BA24, Chinese after 8EE1F699A3C71906965515B11F8C1B9EC924E5EF73D8D7738EEE38D46D30419A, English after A53DA51E9C59D7CF1067B4BDB7F06E4B8C2FFBCD6F904A87617C97F5195F09C6. Not a substitute for full translation QA.
