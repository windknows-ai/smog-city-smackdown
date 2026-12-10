# Wright brothers R shield: torso readability
Baseline: bd41ac3. Isolated candidate, no production deployment or final character acceptance.

Real linked Chrome PvP (separate host and guest contexts), Wright brothers guest vs Odin: guest pressed R once, one authoritative cast, both clients drew hero and existing Wright pose atlas, with no page errors in either A/B room. The native host and guest 500 ms screenshots show the previous pale cloth hid the chest and forward arm. In the candidate the arm and jacket are readable through the cloth; the outline, seams, central hardware and nearby gauge continue to communicate the shield. Rooms randomly picked light and dark city variants respectively, so whole-frame difference is not the acceptance measure.

Only the R defense cloth fill is blended at 62% of its prior opacity (peak .85 to .527). Existing silhouette, pass order, shadow coordinates, gauge, animation and all attacks retain their original presentation. Other fabric call sites execute the original draw path. No gameplay, balance, state/timing, asset or network changes.

Browser regression: 20 exact neutral combat/support cases and full HKK/CST prefixes match bd41ac3; real E/F input suite, native viewport texture checks and shared F/I cinematic tests pass. Native I tests passed for near, max range, outside, existing invulnerability, PvE, depth edge/outside, late entry, height in/out, and landing.

Evidence (local QA): wright-shield-before and wright-shield-after; wright-vac-{0,1}-mid.png for the two actual perspectives, alongside 14 total screenshots per run and evidence.json. JSON SHA-256 baseline 415D001E199B5EFBC346E3F1B090D26D5A067384E5D7EBB4AFA7F0BAE48427CB; candidate EA65395DBF68CC8222C38E1E72994F2C5E1136BE654F6E6365C7F42D1B17116A.
