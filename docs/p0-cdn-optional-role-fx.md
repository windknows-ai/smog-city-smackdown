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
| First HQ | 1105 | 732 | 193 |
| Repeat HQ | 1104 | 2 | 4 |
| First dungeon navigation | 1105 | 104 | 212 |
| Character choice | 1 | 1 | 1 |
| 25s sample fight | 0 | 0 | 0 |
| HQ return | 1037 | 2 | 2 |
| One fresh browser QA pass, HQ + dungeon | 2096 | 814 | 385 |

Cold 193 is below 250 and warm 4 below 10. The first HQ plus first dungeon navigation measured 405 total and is not a claim for an entire account. Nominal file body bytes on 200 stages (no transport headers/compression, derived from each actual logged path and generated file size): HQ 37,012,464 to 8,273,270; first dungeon navigation 8,389,194 to 14,449,583; fresh HQ + dungeon pass 44,094,890 to 21,455,371. Initial HQ reductions reflect bytes not downloaded, not URL aggregation or lowering quality. The repeat and return counters include one HTML 304 plus favicon/late requests. This, and the 25-second zero sample, do not prove zero cold first-cast fetches outside the harness path.

## Acceptance boundary

This branch is not merged and must not be deployed until comparison of the first authored cast frames under a constrained browser cache, game integration smoke and an online linked test using the standard isolated validation policy pass. Any missing or ambiguous shared asset ownership should stay eager; any failed first authored render is a release blocker, not a reason to hide visual changes.
