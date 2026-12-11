# Amelia Earhart Wave 6 candidate

Exact cumulative base ef4cd7694f5f348184b5fc3008aece58b19980a5. Earhart-only. No formal deployment, shared gameplay edits or Claude modifications.

## Dedicated Q and actual-mode utility

Q Loop the Loop uses a dedicated hurt/lock timer only after real target acquisition. Native baseline released ordinary Solo pursuit at +65 (admission +5, 60f) and PvP movement at +26 (admission +5, old effective 21f). Candidate sets 90f: ordinary Solo first real move +95, both PvP facings first real move +96 (timer expires +95). Solo rank III actual +5 damage stayed 4.41; all Q landing positions and faces match. Boss-tagged Solo resistance stayed 60f (+5→+65). Protected and far targets remained unaffected; fallback moved 120 units. Only Q has this dedicated CC change; E/F/I use ordinary damage reactions and keep their original timing/protections.

Solo/PvP no-ally native input:
- E found and damaged the lone enemy (11.76 / 10 measured). Existing multi-target test visits ranked targets two and three as designed.
- R +40% basic damage: 3.675→5.145 Solo, 3.15→4.41 PvP. PvE rank III's next-hit bonus remained after the cast's buff ended, doubled 3.675→7.35, and consumed once. PvP wording says the cloud does not hide against players.
- F accepted at 50 EN, deducted all 50 at acceptance, rejected at 49. Same single-foe damage 20.727 PvE / 17.64 PvP with no PvE freeze. Native route matrix exercised neutral/up/down/both, no matching lane, edge and mid-cast direction changes; no repeated target and same nine-frame waypoint cadence. Linked real guest input proved Up after the cinematic overrides held Down from the frozen part and chooses the upper waypoint.
- I native in-range/outside test: 27.972 PvP / 17.64 PvE inside, zero outside. In PvP, newly-in-range outside target was not tagged. A real KO after the active buff began gave exactly 60 additional frames off Q cooldown in both modes, and zero off I after normal elapsed-time adjustment. Description now explicitly says on subsequent KOs, Q/E/R/F only, foes in reach for the initial sweep.
- Existing PvP passive controlled sample: running near an opponent, accepted roll prevented the hit; immediately repeated attempt did not bypass 360-frame gate.

## Visual/audio/dual-client

Added four dedicated transparent propeller-club pose frames using the actual approved in-project Earhart actor as the reference. Costume, goggles, scarf, pose scale, actor collision, flight, body and existing approved map/globe are unchanged. The four assets are lazy-warmed on the role, Canvas used two distinct frames each for light and heavy; reference crop retained in private QA. Physical Q/E/R/F/I on paired local browsers passed, matching authority cast counts and effect IDs. Q held and released without added frames to casting; local F used the world-only path, while I used independent painted frames and cue. Basic single light contact: clean 3.15 HP, guarded 0.945 HP, absorbed 3.15 shield/0 HP, miss 0. Named cues on each route and WebAudio analyser passed F/I and six basic outcomes, not physical speakers. Existing film/canvas snapshots and all 22 exact baseline contract states passed after excluding only the deliberately changed Q control duration.

| # | Result and limitations |
|---|---|
| 1 | All five natively accepted in both modes, actual local paired inputs and targets checked. |
| 2 | Distinct world-only F and I rendering/hold/release, paired cue and HP freeze proved. |
| 3 | Approved actor used to draw four separate native basic poses; previously approved aircraft, globe and character art retained. No roster-wide visual sign-off. |
| 4 | Same actor/collision origin and preserved texture ratio for all new basic keys; full scene benchmark pending. |
| 5 | Raised and opposite F lanes, fallback/edges, Q protect/fallback and I anchor ranges tested; no blanket human hit-rate claim. |
| 6 | Distinct grounded L1–L3 and H animation and correct aspect were traced in both modes. Standalone HC/air remains unverified. |
| 7 | Barrel-roll trigger and 360f lockout in controlled native damage; no PvP proc RNG altered. |
| 8 | R bonus and crit consumption, Q route and F targeting in an actual sequence, I cooldown callback proven with real KO. |
| 9 | Actual damage, 50 EN boundary, ordinary timers and native baseline numbers. |
| 10 | Each role cast animation/cinematic and basic anticipation/contact sampled. |
| 11 | Dynamic markers and role-specific geometry validated in native and loopback where reported; no exhaustive XYZ trial. |
| 12 | Local captures show readable actors and attached effects; dense multiplayer visibility not independently verified. |
| 13 | Distinct lone-enemy targeting, lane steering and situational R/K.O. mechanics; competitive comparisons outstanding. |
| 14 | Separate F/I and six propeller audio routes confirmed via WebAudio and native outcome traces. |
| 15 | Human, physical device and WAN not performed. |
| 16 | Q dedicated 90f versus eligible ordinary targets both modes; existing Boss exception retained. |
| 17 | No teammates required in the native and linked one-on-one tested routes. |

Run `node tools/earhart-wave6-control.cjs`, `node tools/earhart-basic-wave6.cjs`, and `node tools/earhart-performance.js http://127.0.0.1:53856/ --base=http://127.0.0.1:53857/ --online --audio`. Set EAR_RELAY to the local relay origin including trailing slash, EARHART_SHOTS/EARHART_BASIC_SHOTS for native and linked evidence. Candidate/base were served from separate exact worktrees. No public endpoints.
