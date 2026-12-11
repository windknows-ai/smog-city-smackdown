# Lu Bu isolated review (Wave 8)

Base: `b36c3765e251297fd3ed6f7c69a2ca18f29f11a5`. Candidate only. The
established halberd gameplay, all five cast definitions, collision, balances,
PvP protections and assets for other characters remain unchanged. There is no
tip/shaft mechanic. PvE token creation is explicitly limited to Lu Bu; it restores
the already-described +20% passive on the next damaging Q/E/F after two clean
basics. Before, no Solo token meant the charge stayed at two and was ignored.
It works as before in PvP and does not allocate a PvP cap in Solo.

| Slot | Native PvP / Solo rank I at controlled in-range contact | Utility and boundary |
| --- | --- | --- |
| Q | 7.14 / 18.02 HP, first result +4 ticks; PvP CD 442f | Existing forward rush, 190 displacement in open space; one contact per eligible target. |
| E | 7.14 / 18.02 HP, +9; PvP CD 475f | Existing area sweep without self displacement; with two passive stacks, 8.568 / 21.624. |
| R | PvP light 2.10→2.835; Solo light 5.30→7.155; PvP CD 598f | No ally required, real +35%, expires/spends as before. PvP guard retains the charge; Solo rank III grants the existing 7-point shield. |
| F | 15.12 / 38.16 HP, +40; PvP CD 663f | Costs 50; 49 refuses. In-range normal dash does not negate hit, guard reduces to 4.536, lane exit misses. Non-dash protection preserved. Local cinematic and delayed ground strike remain distinct. Old ambiguous bilingual copy corrected. |
| I | Native close PvP +31/+80, 33.60 total at tested conditions, cap token 35; Solo +64/+113, 85.1392 in fixed target fixture | Forward boundary 305 hits/306 misses, mirrored rear case, beyond depth and late entrant miss. Stable no recapture, returns action, no PvE cinematic hold; separate PvP timer hold and authored full cinematic. |

Dedicated light/heavy windup and contact poses use Lu Bu's existing painted
style and equipment. Images keep independent feet pivots and the established
render height; nothing changes timing, socket collision or damage. Both modes
draw the asset at native aspect through the canvas; L1–L3 and heavy were
exercised, and guard/absorption/miss/hit yielded different sound routes. Air
normals still use existing art. Skill poses/cues retain original painted sheets.
Layer proof covers mirrored shield/plume in front of the fighter but below HUD,
and back-layer cloth/debris. The F cue remains local; I has the full asset in 14
sampled cinematic frames across F/I. Existing lane outline is a range guide,
not the main attack asset.

#16: no separate timed movement control on these five casts. The ordinary
damage hit reaction (16 ticks on Q/E, 23 on F in the controlled ordinary
target) and the I cinematic target hold are not counted as 1.5 s dedicated
control. Explicit Solo boss fixture hits once without any movement root. Rank I
controlled tests and specific rank III shield verification are not every build,
boss, live match or network condition.

Evidence in the local QA folder `wave8-lubu-17`: native combat
`wave8-rules.cjs.final.log`, passive before/after `passive.log` and
`passive-wave8.cjs.final.log`, rendering `redesign.js.final.log` and
`render-layers.js.final.log`, I boundaries `ult-lock.js.final.log`, basic
trace/screenshots `basic-wave8.cjs.log` and `basic/`, physical guest-key
paired run `linked-final.log`. Tests use localhost candidate :53917 and local
relay :53767; not hosted or deployed. Human/WAN/physical-phone play and final
subjective art signoff are outstanding. Not every possible animation, layer
overlap, shield type or input device is represented.
