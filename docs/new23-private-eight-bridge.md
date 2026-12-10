# Private-eight: Gilgamesh and Kobe bridge

Base: private-six F-recovery tree c5507c8 (15d705d adds only its manifest). Source kits: Gilgamesh 6c9e6b4, Kobe c02c9d0. This is a localhost-only compatibility candidate, not a release from public Hero HQ. No public or preview deployment. HQ 67cb64f shares ancestor 79025df and has substantial independent changes in index and cinematic code; never replace the HQ files with this branch. Before any eventual integration, port only the author-specific hooks to a then-current authorized release baseline and rerun both old-51 and full candidate acceptance.

## Entry

In this worktree, run `py -3 -m http.server 53967 --bind 127.0.0.1` in a separate local shell if the port is free. Open `http://127.0.0.1:53967/?newKits=private-eight`. Two clients must both open this exact preset to join the same private room. The private-eight room namespace is distinct from private-six and ordinary public rooms. For prior behavior use the identical URL with `private-six`, or omit the query for the old-51 roster. This local branch is not the Hero HQ test or Solo campaign handoff.

## Safeguards

- No complete shared-file import; add per-role dispatch to the existing damage, F prerequisites/recovery, cinematic, and draw paths. The existing six keep their own hook calls. Gilgamesh F requires a placed weapon and commits at 5; Kobe brakes at 3 but commits the actual shot at 15. Do not use Kobe's HK at=3 as the recovery boundary.
- Register starts/casts and HK effect IDs only at the end of the existing canonical append hook. Isolated single-kit branches use effect code 201 and cast indices 85–88 for either role and **must not** share a room with this build. The existing private-six hero IDs include its prior historical private placement, also left untouched.
- Exact browser maps against HQ 67cb64f and pre-bridge private-six: default and synthetic non-loopback unchanged at 51 fighter IDs, 266 effect positions, 222 cast positions. Private-six 57/276/246 unchanged byte-for-byte in all maps. Private-eight adds two class IDs (57/58), two effects (276 Gil treasury, 277 Kobe shot), and eight casts (246–249 Gil, 250–253 Kobe); all prior private-six IDs preserved position-for-position.
- Existing private-six candidates Captain, Iron Man, Strange, Harry, Dumbledore still require their approved matching body/portrait art; opt-in registration does not mark them visually accepted. Old-51, PvE, WAN/device and human final acceptance are separate gates.

## Browser evidence

Runtime QA serves bytes from exact local trees and aborts all offsite HTTP, including relay TURN; only the private randomly namespaced WebSocket is used for transport. Logs, exact registry snapshots and combat images are under D: Dot-QA/new23-wire-audit. The setup assigns fighting positions/HP for repeatability; actual actions are keyboard events unless a legacy test explicitly uses its host fixture.

- Gilgamesh Q/E/R/F/I: 8/10/4/18/35 on both browsers. F without a planted weapon costs no energy and emits no cue. When legal, F recalls the farther weapon; R shield 8; I respects opening position despite subsequent opposing movement/jump/dash input; synchronous F/I cues.
- Kobe Q/E/R/F/I: 8/10/4/18/35 on both browsers; same in direct Kobe vs Gilgamesh replay. First I creates the setup without spending/locking, second I locks on actual release; linked F brake/release and I gathering/release Canvas paintings verified. F/I cues synchronized.
- Luffy vs Iron Man: native Q/E/R/F/I 5.6/7/2.8/12.6/23.8 on both browsers; F setup/recast and I lock preserved.

### Existing six replay on private-eight

| Existing kit | Replayed result |
|---|---|
| Captain America | Four linked 2v2 contexts, Q/E/R/F/I complete, F/I cue agreement, defense expires, actual team-protection drawings on all four. |
| Iron Man | Two linked contexts, Q/E/R/F/I, device/line release and warning; actual registered effect drawings. |
| Doctor Strange | Two linked contexts, Q/E/R/F/I, eligible and ineligible I close branches checked, no late capture; actual effect drawings. |
| Harry Potter | Two linked contexts, Q/E/R/F/I; remote Newton's four-key projectile gate, R/I capture, strong/weak echo, no late target; actual effect drawings. |
| Dumbledore | Four linked 2v2 contexts, Q/E/R/F/I with different-peer support; phoenix persistence/owner KO clean-up, actual effect drawings on four peers. |
| Luffy | Two linked contexts vs Iron Man, Q/E/R/F/I with physical input, F anchor recast and I cue / opening lock preserved. |

Direct reverse matchup Gilgamesh vs Kobe also passed, with all five values unchanged at 8/10/4/18/35. Initial Iron Man/Strange wrapper attempts passed into teardown but failed their bare-page assertions because the wrapper incorrectly added the roster flag to every page. Corrected only the test runner, then both entire cases passed. All logs retained, use ironman-b.log / strange-b.log for passing reruns.
