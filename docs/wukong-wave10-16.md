# Wukong — Wave 10 engineering checks

Scope: exact isolated base 95e79fdfc0971e6fd39df26c4f8e94903d90de90, no release. Criterion #15 (human real-world play) excluded; mobile/WAN not tested. Only Wukong contact presentation and sound changed; all original images, Q/E/R/F/I mechanics, model size, hit ranges, recovery and PvE progression unchanged.

| Gate | Native evidence |
| --- | --- |
| 1 | Q rides the painted cloud then lands; E extends/retracts the staff; R shields and petrifies; F hair clones share one crossing attack; I staff sweep and crater. Five actual keyboard casts replicate in loopback, not just registered entries. |
| 2 | Distinct F local and I authored full cinematics, both draw and sound once through actual two-peer capture with simulation/HP frozen before thaw. PvE gets no PvP cinematic freeze. F permits walking outside, unlike captured I. |
| 3 | Original approved cloud, rod, basalt, clone and I actor remain bit-for-bit untouched; no new drawn geometry substituted for original art. |
| 4 | Existing 122 px base stance, active authored full contact same foot anchor in both facings. At most three simultaneous body passes in old contact are one now. |
| 5 | Both faces, modal controls, x/y lane boundaries, out-of-range/exit/dash, delayed release and both I beats sampled at controlled actual motion. No claim of human hit rate. |
| 6 | Original role-specific windup and staff-contact sprite preserved; mirrored L1/L2/L3/H/HC/A1 all hit. In 24 native comparisons original before/after damage is exact. |
| 7 | 'Great Sage' real aerial hit arms 180 simulation ticks, next grounded hit is 1.2× in both modes and consumes once. |
| 8 | Measured actual aerial → grounded follow-through and Q displacement, original move lock intentionally preserved. |
| 9 | Twenty F/I range and facing cases compared exact A/B: hit ticks, damage, cooldown and meter. F costs 50; 0/49.9 and active cooldown reject. Q/E amounts/opposite-facing equality preserved. |
| 10 | Golden rendered traces bind cloud to feet, rod extends and retracts, R shows material/shatters, F and I use distinct authored staged poses. |
| 11 | E tip boundary, F depth close 79→hit/80→miss, actual dash inside/outside, I narrow lane and footprint/late capture. |
| 12 | Golden draw paths and 24 facing/mode attack tracks show correct actor/active props; inactive keyframe no longer stacks on active fighter. Legitimate F clones are untouched. |
| 13 | Triple-jump/air-to-ground pressure and two-sided staff control distinguish the role without adding rules. |
| 14 | Actual light/heavy/guard cues observed on contact; 14 weighted WebAudio peaks for approved five moves and separate F/I cues. |
| 16 | No authored 1.5 s dedicated stun/root in the role. Standard knockback/knockdown and accepted cinematic capture follow intact existing semantics. |
| 17 | Solo and opponent-only room each exercise full kit; R self shield 17 PvP / 24 PvE at tier I, band and recovery persist without allies. |

Evidence: tools/wukong-wave10-basics.cjs (set WU_BASICS_ASSERT=1 for candidate-only checks), tools/wukong-wave10-audio.cjs, tools/wukong-prototype.js, tools/wukong-capstone.js, tools/wukong-visual-golden.js, tools/wukong-capstone-net.js, tools/wukong-cinematic-art.js, tools/wukong-cinematic-online.js, tools/wukong-f-spatial.js and tools/wukong-ult-position.js against loopback. The stock capstone was a stale cached-art test: now waits for real lazy-loaded Wukong sprites before running frozen-time checks. The linked capstone uses actual keyboard events and rejects any non-local browser request.
