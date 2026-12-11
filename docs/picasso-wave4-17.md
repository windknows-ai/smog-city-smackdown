# Picasso Wave 4 candidate

Cumulative base: daf8c47b73216b362f32d16049e5438a062509ad. This candidate changes Picasso only; no live deployment and no shared combat-rule/Claude work.

## Dedicated control: actual native input and response

| Ability | Exact baseline | Exact candidate |
|---|---|---|
| Q Smear | Trail nominal shared helper 20/36, but dash contact's own Blue Period passive could take precedence, returning movement after 18 PvP / 30 PvE simulation frames in the captured case. | Capture frame +2, native movement +92 in both modes. Trail gets its own root before dash damage in its marked footprint; ordinary movement collision/dash damage 3.168 PvP / 4.62 PvE unchanged. |
| R Palette blue/all | Native response +14→34 PvP (20), +14→50 PvE (36). | Native +14→104 in PvP and normal Solo; PvE rank III all palette same floor. Boss-flagged Q/R test still 18 frames. Red, yellow and next colour rotation unchanged. |
| F Guernica | PvP dedicated target disabled at +11, old generic duration released pursuit at +60 even though payout was later. PvE already used 90/150. | PvP explicit 90f control timer +11→101; real pursuit after old impact resumes at +118. Same payout +100, 10.56 PvP / 15.4 PvE, rank III +160 and 20.02 measured unchanged. Target already outside at selection neither disabled nor damaged. Runtime deducts 50 EN; 49 rejected; eventual energy gain is distinct from initial cost. |
| I Masterpiece | Already dedicated control: PvP +43→193 in controlled simulation; PvE retained its 300-frame ordinary action denial plus existing impact. | No behavior change. Separate tested opening edge, protection, no capture of late entrants, independent canvas damage and caster recovery remain as authored. |

Time stop is not counted as #16 control. Blue Period's short repeat-limited triggered passive was kept (a separate incidental on-hit effect, not one of five dedicated skills); a blue light hit applied its native short pin with per-target 120f reproc guard, a Rose light hit healed in both modes. Independent guard/air/invulnerability/Boss rules were not changed.

## Utility and art

- Q moved 220 and hit while creating the trail; E clean hit marked an opponent and a subsequent equal neutral attack dealt exactly 1.20× in both modes. R blue denied movement; red reduced the tested incoming hit from 12 to 8.4 PvP (27.3→18.9187 net PvE) and returned damage; yellow increased travel from 77.76 to 94.99 world units over the same 25 simulation frames. Rank III all remains PvE-only. Chinese runtime returns existing mode labels and the updated range/control descriptions.
- Four new transparent light/heavy poses were created using the approved in-project Picasso reference, preserving face, striped costume, sash, brush and scale. Painterly fragments now sample the existing painted material rather than procedural flat polygons. All cast bodies, colour-specific assets, counter art, Q trail, Cubism and I gallery remain authored.
- Keyboard L1/L2/L3 and heavy native in both modes used the dedicated pose pair; PvP clean light 2.64, guard 0.792, fully absorbed 2.64, whiff 0. Role cues distinct for swing, light/heavy impact, guard and absorption. Additional tests exercise Canvas and browser WebAudio, not microphone speakers or a human opponent.

| # | Evidence and limits |
|---|---|
| 1 | Five native routes and mode-specific R; paired real inputs tested locally. |
| 2 | F local and I independent art, freeze and simulation/HP pause; actual host/guest cue/settlement evidence plus I boundary matrix. |
| 3 | Approved character reference-derived body poses, existing painted skill art with geometric decorative pieces replaced. Final art review remains open. |
| 4 | Same body/foot anchor and collision; snapshots against another existing character. No whole-roster parity claim. |
| 5 | Q movement/trail edge, R near/outside and I opening range exercised. Exhaustive XYZ trajectories/hit-rate not measured. |
| 6 | Dedicated grounded L1–L3/H route in PvE and PvP, anticipation/contact; no separate HC or air acceptance. |
| 7 | Existing Blue/Rose native actual benefit and Blue repeat gate; not extended into long recurring control. |
| 8 | Controlled E damage follow-up, R mode reactions, F response/payout and I counter boundaries; whole-match chaining/pressure still requires play. |
| 9 | F energy/balance/payout preserved; Q/R increases are only requested dedicated control correction, not global retuning. |
| 10 | Native painted five-slot runtime traces and captured staff anticipation/contact. |
| 11 | Q/R native targeted inside/outside and I pair geometry. Exhaustive XYZ/animation collision overlay not claimed. |
| 12 | Native Canvas and paired clips checked; dense live 2v2 readability pending. |
| 13 | Distinct mode outcomes verified; competitive matchup comparisons unverified. |
| 14 | Different native contact sounds logged and WebAudio paths measured. |
| 15 | Human, WAN and physical phone play not performed. |
| 16 | Q/R/F native measurement table above, existing I maintained. |
| 17 | No teammates used in native utility/defense and actual linked transport cases. |

Test through local candidate: `node tools/picasso-control-wave4.cjs`, `node tools/picasso-value-wave4.cjs`, `node tools/picasso-basic-wave4.cjs`, `node tools/picasso-redesign.js http://127.0.0.1:52650/ --online --audio`, and `node tools/picasso-ult-opening-lock.js http://127.0.0.1:52650/ --online`. Set PC_RELAY to local relay with a trailing slash. PC_BASELINE=1 runs the measurement against the exact baseline host. No public endpoints.
