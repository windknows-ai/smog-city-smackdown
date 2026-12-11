# New23 local release preflight

Inputs: production source 19cbe46e2028748bc3915a44a5d1322127e44010; private QA e498e2ab6c452685ff3657f89788374fddecf546. Runtime is 834decb516065088e6d3e5ba2e8169c13ff0a883; the later QA commits add docs/tools only. This branch changes packaging and QA only. No deployed code, merge, room tests, or art changes.

## Verified locally

- [x] The two inputs diverge at 79025dff86339ce65db88537e27dace441456b6f. Git merge-tree conflicts in index.html and pvp-cinematic.js. The private HTML has no HQ v3 script reference; replacing whole files would lose later HQ, PvP, F and CDN changes. The production lobby/hq-v3.js blob matches 679f216 (5233a168a34321ebe5e63f79bab60d125ff904f6).
- [x] The current deferred builder succeeds on 19cbe46 (1,127 active files, 9ed553c0a7930c80137baa461d8893447b5e96ab852858df55c52710a151bed1). On unmerged 834decb it correctly fails because the authored warmCombatFighter hook is absent. No fake hook or bypass is proposed for release.
- [x] An inventory-only build (deferral explicitly disabled for this audit) formerly dropped 75 referenced media files. It now copies football-art (22), racing-art (26), homelander-art (13) and zhuge-art (14), all byte-for-byte, totaling 3,293,648 bytes. Private inventory hash: eab526ced4b2bec376002ad10e84d72b74d5943adbbac2d94b335be49775e244. A shared strict allowlist is used in both current emission and raw historical compatibility staging.
- [x] Three tracked opt-in Thor review PNGs (4,744,414 bytes) are present in the private fixture; zero appear in the artifact or its cache rules. Raw Vercel source excludes art-review/ as a second barrier. The Thor private draft URLs are only attempted if both the private kit and draft flag are on, so these routes are intentionally not available in a release artifact.
- [x] Patched 19cbe46 old51 output has the exact same artifact digest/member count as the pre-patch control; recursive git diff --no-index --exit-code returned 0 including the HTML, Vercel JSON and binaries. This is artifact-builder compatibility, not a fresh Vercel/full retained-generation run.
- [x] Captain, Iron Man, Doctor Strange, Harry and Dumbledore have no matching tracked canonical art/spr entries at 834decb. The private fight renderer for missing debut sprites runs effects and returns rather than drawing the generic fighter. Old mechanics coverage therefore cannot stand in for visible characters. Thor draft flags and partial Tyson/Thor frames are not art acceptance.

## Next integration gates

1. Start from exact production source; bring across new-role code as explicit role-scoped changes. Port cinematic predicates/recall/locks without replacing the production accepted-cast or pose-hold state machinery. Keep HQ v3/hub and the latest PvP match/lobby handshake; verify no stale scripts replace their production equivalents.
2. Retain localhost-only gating in private runs. Use the real deferred artifact builder, preserving its authored warm hooks, then validate that all approved URLs resolve from the active hashed generation and that drafts/fallbacks cannot enter the release. Rebuild with retained immutable generations and verify the existing <99,000,000 byte artifact budget on the actual merged output.
3. Close canonical portrait/body/action art gaps before any public roster activation. Use real first-visible portrait and body frames and skill-action capture, not successful damage alone.
4. Then run local PvP regression: host/guest start and round end, late visitor spectates the ongoing match without taking a combat seat, queued visitor joins only the next lobby, selected New23 representative F/I once both peers accept, and no stale late-join state after reconnect; prove legacy F and HQ/classic invariants separately. None of these combined tests are claimed here.

Reproduce asset inventory (loopback/offline, no hosting): node tools/check-new23-cdn-inventory.cjs <exact-834decb-checkout> <fresh-output-dir>.
