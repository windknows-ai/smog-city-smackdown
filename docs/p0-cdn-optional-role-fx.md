# Optional authored-FX cold-load experiment (not a release)

Branch from the separately retained ec03bf5 safe artifact builder. All measurements are on loopback; no deployment, no Vercel or Cloudflare testing, no edits to the Claude worktree, and no gameplay, visual file or rule changes.

Run (PowerShell, use a new output path and local port):
```powershell
$env:SMOG_CDN_DEFER_FX = '1'
node tools/build-optional-fx-artifact.cjs SOURCE NEW_OUTPUT
$env:PORT = '58005'
node tools/serve-versioned-cdn.cjs NEW_OUTPUT
# In another shell, using the unchanged Claude harness:
node --require ./tools/qa-loopback-browser.cjs <claude-checkout>/tools/cdn-measure.cjs http://127.0.0.1:58005/
```

The optional emitted artifact transforms Image allocations only for known authored image owners under fx/. Core/shared/status assets and uncertain ownership remain eager. It prefetches a focused character in the existing picker, selected lineups in native rooms, and the actual active roster on play. The existing image APIs still trigger demand loading if a paint or decode sees an unrequested image. The browser's actual src, art fallback and primary readiness semantics remain in charge; this does not block simulation or skip casts. The native game, Claude's files and all original art remain unmodified. No giant combined payload; each fetched asset remains its original individually versioned bytes. This is an experimental asset request schedule, not proof that every artwork is ready at first cast.

## Same Claude harness, exactly unchanged

Source for Claude compatibility is the previously pinned isolated runtime patch on top of 6a25406 (2729445, unopened Claude-owned source). Safe then optional role asset scheduling:

| Stage | Baseline | Safe ec03bf5-compatible | Experimental |
|---|---:|---:|---:|
| First HQ | 1105 | 732 | 202 |
| Repeat HQ | 1104 | 2 | 3 |
| First dungeon navigation | 1105 | 104 | 212 |
| Character choice | 1 | 1 | 1 |
| 25s sample fight | 0 | 0 | 0 |
| HQ return | 1037 | 2 | 2 |
| One fresh browser QA pass, HQ + dungeon | 2096 | 814 | 393 |

Cold 202 is below 250 and warm 3 below 10. The first HQ plus first dungeon navigation measured 414 total and is not a claim for an entire account. Nominal file body bytes on 200 stages (no transport headers/compression, derived from each actual logged path and generated file size): HQ 37,012,464 to 8,477,586; first dungeon navigation 8,389,194 to 14,457,010; fresh HQ + dungeon pass 44,094,890 to 21,648,068. Initial HQ reductions reflect bytes not downloaded, not URL aggregation or lowering quality. The repeat and return counters include one HTML 304 plus favicon/late requests. This, and the 25-second zero sample, do not prove zero cold first-cast fetches outside the harness path.

## Acceptance boundary

This branch is not merged and must not be deployed until comparison of the first authored cast frames under a constrained browser cache, game integration smoke and an online linked test using the standard isolated validation policy pass. Any missing or ambiguous shared asset ownership should stay eager; any failed first authored render is a release blocker, not a reason to hide visual changes.

### Focused visual checks

The initial 193-request experiment missed some of Wukong’s staff/hair, Qin’s banner/seal and an Mbappé football texture borrowed by Ronaldo in an instrumented first-cast test. The 202-request pass keeps those cross-owner/early-critical files eager, and raises actual selected-line preload priority. Repeating Wukong, Qin and Ronaldo across five skills and two mode fixtures found no authored file omissions relative to the exact safe control; all 20 cold selected-role assets were ready after 1.8 seconds at 55 ms and 1 MiB/s. A fixture damage sample for Ronaldo varied across the unseeded control/experiment runs, so it cannot serve as damage parity proof. Wukong’s existing actual paint golden also passed. This sample does not replace full-roster/double-client first-cast or physical-device testing.

Latest native artifact proof: default HQ/layers/keyboard navigation, 51-character roster and opt-out, A4 51 × 2 test modes and native projectile/held-key gates passed. Native classic Solo 2-2 cleared all three waves (Shaman ward healed 44.2 exactly) with zero browser errors. The entire emitted media set (1,047 images/audio, 46,976,427 bytes) was verified byte-for-byte equal to its source; this is media parity, not a guarantee those assets paint on time. True linked peer and physical-user results are intentionally not represented by local fixture tests.

Seeded follow-up: Jensen, Tesla, Wukong, Ronaldo, Bruce Lee, Musk, Shakespeare and Qin × Q/E/R/F/I × PvE/PvP training fixtures (80 first-cast cases). At 55 ms latency, 1 MiB/s download, fresh browser contexts, and 1.8 s on the existing character picker, the candidate produced **zero omitted image paths and zero damage differences** versus the exact safe control; the raw draw-set diffs were additional assets present in the candidate. All **110/110** queued selected-role image requests completed before play. This resolves the earlier unseeded damage mismatch in the measured cases. It remains a representative browser fixture, not proof over all 51 roles, true linked players, immediate zero-browse selection, or physical devices. Only local validation was performed.

## Exact release rebase: cdd69c6

Run entirely from the isolated candidate worktree on the exact released cdd69c6 parent; unchanged Claude measurement is invoked against a separate isolated compatibility checkout, never Claude's active working tree. No real deployment, public server, public relay or paid service was used.

The original candidate measured 288 cold and 11 repeat on native HQ: the earlier numbers came from a different compatibility route. The title's synthetic GPU pass used a fake game in play state and inadvertently requested authored character effects and fighter frames. The candidate now prevents only deferred authored requests and fighter prewarm while inside that invisible shader pass. Existing GPU drawing code still runs for its shared effects; actual roster warmup remains in picker/room/countdown. Classic stage entry also starts fetching the known wave sprites rather than waiting for a spawned monster to become visible. No wall-clock, combat, artwork, roster, UI or Cloudflare changes.

| Exact cdd69c6-compatible test | Exact cdd69c6 control (same versioned artifact headers) | Initial rebase | Revised |
|---|---:|---:|---:|
| Cold native HQ | 1,098 | 288 | 187 |
| Repeat native HQ | 2 | 11 | 10 |
| Select hero | 0 | 49 | 49 |
| Start classic match and first cast | 0 | 1 | 16 |
| Following active 25 seconds | 0 | 1 | 0 |

Cold HQ payload from logged files was 48,889,070→8,262,806 bytes (83.1% lower; excludes headers). The 49 first roster picker images (5,236,750 bytes) and 16 first battle bootstrap assets (1,143,230 bytes, including gob/blob/drone) were deferred to actual usage, not removed. Repeat includes eight images not fetched during shorter cold splash, one HTML revalidation and favicon; 10 is at the budget limit, not guaranteed for every timing pattern. All 1,047 shipped image/audio assets (46,976,427 bytes) are byte-identical to cdd69c6.

Unchanged Claude harness on the isolated compatibility build measured cold/repeat/dungeon/choose/fight/return/one fresh QA **202/4/111/17/0/2/281**. The first portal race moved some assets to the later actual selection, not hidden network work.

Private two-client WebRTC fixture fed native room signaling via the real relay Room message/close handlers and local socket adapters, with external peers, TURN/STUN and public services blocked. The launch and room code testing actually crossed two Chrome browser contexts. With 55ms/1MiB/s, choosing Lei Jun and pressing guest F at fight start, and leaving the opposing lineup empty and having the game randomly draw Tesla (seeded) followed by immediate guest Q, both settled the same as the exact baseline per side. The candidate painted the authored Lei Jun devices and Tesla arc on both clients in those first casts; the exact control did not yet paint those particular textures. Direct WebRTC connected on both sides for both cases. Exact control logged transient startup JM_ART errors under the same slow loading, revised candidate recorded zero in both linked cases; this is not a blanket fix for every registration race. Classic Solo 2-2 cleared all three waves and retained the 44.2 Shaman heal, zero errors. The adopted low-risk mitigation did not need a gameplay delay or a blanket asset pack. This does not represent WAN/real-device or all-roster visual acceptance. No release is implied.

The revised optional artifact's seeded 1-ms selected-character comparison covered 40 cases (Wukong, Lei Jun, Tesla, Ronaldo × five skills × two training modes): no file drawn by exact cdd69c6 went missing and damage matched in all cases. However 0/32 queued files had completed at that artificially immediate boundary, and some exact/control authored poses were also absent. This a baseline parity test under simultaneous start, not a guarantee all selected FX are immediately rich. The linked countdown above is the stronger native authored-cast proof. The legacy opt-out button's separate older HQ smoke can race a click on revisit; the native request harness verifies actual HQ→picker→classic. No UI changes were made.

### Physical devices and WAN policy

The all-roster cold audit uses isolated Chromium contexts, fixed local network emulation and real canvas draw interception; it cannot stand in for iOS Safari, an Android device, physical input, cross-network ICE/TURN or genuine player experience. These are separate acceptance gates. Do not run browser automation or reconnect loops against Vercel Production or Preview. Use the exact isolated artifact over a private, authenticated, short-lived test endpoint with a trusted HTTPS certificate, cached assets and separately budgeted private signaling. Do not expose the local fixture publicly or silently provision a paid service. For a first actual-device pass, cap to one cold + one warm load per physical device, one private linked match per network pair and one reconnect, recording OS/browser/device, origin, cache state, release hash, ICE route, first-cast frames and request count. Stop on blocker and fix locally; if a secure test setup is unavailable, record the device/WAN gate as not run.

### Full original-roster first-appearance audit

Against exact cdd69c6 baseline and the isolated f34e346-compatible artifact: 51/51 actual runtime roster roles, one selected high-risk art dependency/skill each, separately in PvE and PvP training (102 instrumented cases). Reused one local Chromium process with separate cache contexts to reproduce cold loads. On 55 ms/1 MiB/s with 1.8 seconds in the existing selection screen, zero originally drawn material paths were absent from the candidate and zero damage outcomes differed. 522/525 selected-role asset instances reported network completion at the picker threshold. Three late responses were Ranger nature, Biden rail wake and Yuanzhang granary; these were not role misses in the measured 102 cases. This is not a 255-skill audit or iOS/WAN acceptance, nor does it prove no fallback at all time windows.

Focused repeat of the three late responses, all five slots in each mode (30 cases): zero baseline paint paths omitted; zero damage differences. Ranger nature painted in nine matching cases; the Yuanzhang granary painted in three matching cases. The legacy Biden rail-wake image did not paint in either current artifact; the current Biden renderer uses BIDEN_ART, and the previous audit only expected that legacy image when BIDEN_ART was absent. No art file was deleted or shortened to improve these counts.
