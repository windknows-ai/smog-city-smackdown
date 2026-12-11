# Wright Brothers isolated review (Wave 9)

Base: `d6d428d3eba41d5a34e12c52468a3862bd93781a`. Candidate only.
Existing R translucency 77e2c4f is already in the lineage. No damage, resource,
movement, targeting, collision, status, PvP cap, network, or campaign rules
changed in this worktree.

| Slot | Exact local native rank I proof (PvP / Solo) |
| --- | --- |
| Q | One hit at +5, 4.68 / 8.4 in fixed fixture; 180 movement and same directional lane. PvP cooldown 403f. |
| E | Creates grounded painted checkpoint. No ally: caster alone claims +3.12 HP/8 EN in PvP and approximately +7.82 HP/8 EN in Solo (the captured tick includes the separate small native regeneration). Once per entrant. PvP CD 520f. |
| R | No ally: 9 shield in both modes; Solo rank III 15. Linked team fixture: 9 to nearby ally, 4 to caster. Existing shield mechanics/timer retained. PvP CD 559f. |
| F | Costs 50; 49 refuses. Fixed in-range 13 / 25.9. PvP dash frames inside line do not block hit; guard leaves 4.329; moving outside depth/elevated/outside targeting misses, separate protection remains. Own ready grounded E checkpoint plus back input switches flight lane, one aid drop (+3.12 HP/+7 EN in PvP). PvP CD 702f. |
| I | Rank I close fixed contact 22.75 / 49.224 across two passes; same opening X/Y/Z qualification and independently available aid fields. Eleven opening cases cover out-of-range, delayed entry, elevation and landings. PvP hold is distinct from the F local pause; Solo never takes the cinematic freeze. |

#16: no dedicated control cast, only 13–14f ordinary hit reactions, and I
opening positional hold belonging to its cinematic stage. No duration artificially
increased. Solo boss target takes the native F hit without a new root.
No-ally passive, fifth clean actual basic: +3 energy above normal energy gain
(in both modes, not triggered on the preceding four). The no-ally R/E/F proof
and the representative real ally dual test verify both branches.

## Art and feedback

Four new grounded light/heavy windup and contact sprites use the checked-in
Wright sprite as visual reference: same goggles, leather outfit and strapped
wing. Art is selected without changing attack definitions. Air attacks retain
their existing visuals. Layered artist-painted sail replaces R's code-drawn
main panel; prior translucency is preserved, projection narrowed and shifted
outward so the face and jacket remain visible. E uses new painted ground
platform with the original windsock; existing guides remain functional.
I uses a role-specific painted Kitty Hawk workshop, retaining animated gliders
and source character; backgrounds and prop assets load only for Wright use.
Dedicated swings, clean light/heavy hits, shields and guard audio use scope
guards. WebAudio output verified 11 cues; canvas recorded both modes / facings.

## Evidence

Local QA directory `wave9-wright-17`: `rules-baseline.log`,
`wave9-rules.cjs.final.log` (26 native branches), `basic-wave9.cjs.final.log`,
`ult-lock.js.final.log` (11 scenarios), `performance.js.exact.log` (20 exact
native candidate/base snapshots, checkpoint lane cases, F/I Canvas checks),
`audiovisual-wave9.cjs.exact.log`, and capture folders.
`linked.log` records 5 physical guest keyboard casts on two independent
localhost contexts, matching F/I cinematic IDs and clocks, actual R ally value
and real E→F checkpoint use. That paired trace predates the final cosmetic
painted I backdrop; exact final I backdrop is tested by native Canvas, not
claimed independently replayed across a wide area network.
No human, physical phone, WAN or final subjective visual approval. Not every
PvE monster and effect overlap is represented; no production deployment.
