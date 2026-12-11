# Churchill | Wave 7 role-local engineering evidence

Base 3411de385207c0f41cfb2b49d3b9961ac72939d2. Final 874b23c (apply 4c50bc3 then 874b23c). Only Churchill logic and two role art modules; existing approved painted actor/prop atlases reused. No global combat/network/PvE campaign/lobby or production changes. #15 human, physical phone, WAN and hardware sound are not claimed.

| Criterion | Current evidence |
|---|---|
| 1 | Native physical Q charge corridor, E dual crossed/parallel blades, R temporary 1-HP protection, F four forward punches, and I bell damage/dedicated control plus morale. Five real loopback PvP physical-key casts replicated. |
| 2 | Independent local browser clients share F/I cue IDs, frame/HP hold, exact health and status. I opening +11, caster returns +26, protected/outside/late entrant excluded. PvE own +42 native I, no PvP cue. |
| 3 | Actual painted civic radio, bell, gloves, floor/rampart and actor atlases reused. Removed procedural bars from I, obsolete R and Rank III F ring, and redundant F glove overlay. Actual guides remain informational. |
| 4 | Matched common idle render 122 px; original grounded body proportions unchanged. |
| 5 | 18 mirrored moving before/after cases prove lane/depth and vertical checks. Q/E/F previously damaged excessively high targets and F could hit behind-caster; now reject. Grounded opportunities retained. |
| 6 | Physical J and K retain original differing main poses plus separate authored impact texture and distinct light/heavy sound. HP samples 2.10/3.78 PvP unchanged. |
| 7 | Native defensive scaling checked at 100/50/20/1% HP (100/80/68/60.4 damage per 100). PvE first lethal hit saved to 1 +300f fury; same stage retry down; next re-arms; no PvP free save outside R. |
| 8 | Actual I→J 2.10→2.73 (+30%). R III stand-alone shows +30% bonus in PvE. Actual held Down changes twin E slopes +1.6/−1.6 to 0/0; centered target loses HP only for crossed route, confirming distinct uses. |
| 9 | 33 physical rows per build; normal PvP Q4.2/E7/R0 protection/F14 across four impacts/I19.58, actual EN 0/0/0/50/120. PvE Q10.5/E25.326/R0/F42.756/I18.9. Intentional deltas Z/front rejection, Q III movement pin and I PvP stun. |
| 10 | Actual Canvas charge, blade trajectories, standing ward, F preview/full punches, I speech/bell. Original F impacts 8/18/28/40 and stage release are unchanged. R expiry verified. |
| 11 | Physical Z counterplay and true X/Y behavior Q/E/F both facings; I exact X/depth edges and protected/outside dead zones. F poses front only; III ground shockwave lower Z than the punches. |
| 12 | R protection paint at feet so head/torso readable. Local F one side-mounted glove plus actual stance. I one painted actor, no world duplicate; head/hand framing improved away from plaque and main station props. |
| 13 | Native low-HP defensive choice, optional E lanes, R guard and sustained morale distinguish the brawler. Linked R survives a real hostile J, not just a helper mutation. |
| 14 | Ten actual independent WebAudio analyzer nonzero cues: tailored light/heavy, brick charge, wedges, ward/clash, fourth punch, bell and separate F/I. Not hardware-audio listening. |
| 16 | I actual dedicated PvP lock 60→90, preserved through its own same-frame damage; PvE incl. boss keeps existing 120. QIII keeps knockdown and clean ordinary movement pin 90, no additional pin on bosses or fully absorbing shield. Ordinary E/F hit reactions not inflated. |
| 17 | Native no-allies and four-actor controlled physical cases preserve actual benefit for all five; R protects self without allies and allied HP remains 65 in four-actor samples. |

Evidence: native-before.log/native-after.log (33 each), geometry-before.log/geometry.log (18 each), passive.log (low HP, held Down and real I→J), stage.log (8 native and 3 linked I), room-final.log (room all five), visual-final.log (7 normal-speed Canvas checkpoints and WebAudio); screenshots charge.png, wedges.png, ward.png, f-overlay.png, f-world.png, hour-overlay.png, hour-world.png. Run node serve-cc.cjs <repo> <evidence-folder> cc-room.cjs <evidence-folder>, cc-visual.cjs <evidence-folder>, or cc-stage.cjs --heroes=churchill --online. Node syntax and whitespace checks clean.
