# P0 Vercel CDN request incident: local mitigation and evidence

Status: isolated candidate, not deployed. Baseline: approved HQ runtime 67cb64f. There were **zero requests to this project's Production or Preview hosts** during the measured Chrome runs. No provider settings, plan, relay behavior, artworks, roster or game rules changed. ~550,000 requests on Dec 9 and 806,000 / 1,000,000 quota are owner-supplied figures; local tests do not attribute these account totals.

## Containment
- Run sustained QA on loopback: `node tools/qa-local.cjs your-runner.cjs http://127.0.0.1:PORT/`. The bootstrap refuses remote URL arguments before launch and defaults Chromium DNS to loopback only. Tests specifically requiring a controlled multiplayer room can set SMOG_QA_LINKED=1, allowing the already-used direct relay/signaling names but not Vercel hosts. This is for Node Puppeteer/Playwright Chromium QA, not an OS firewall or coverage for unwrapped tools.
- Rejecting a Vercel target exited 2. Checked-in baseline tools had no Vercel host literal, and no Vercel-targeting game QA command line was observed in the sampled processes. Past/outside workflow traffic is unknown. Reuse normal browser contexts unless separate players/accounts require isolation, and avoid cache-busting or disabling cache for repeat QA.
- `.vercelignore` already excludes tools/, relay/, shots/, node_modules/ and *.md, including the new harness/evidence. No changes to deployment exclusions or user assets.

## Results, actual Chromium HTTP wire counts

| Scenario | Baseline | Candidate | Comparison |
|---|---:|---:|---|
| First HQ entry, cold | 1,097 | 710 | −35.3% |
| First character selection, incremental | 0 | 50 | Existing portraits moved from load to select |
| First battle, incremental | 0 | 1 | A monster sprite moved from load to battle |
| Cold full journey, sum | 1,097 | 761 | −30.6% |
| Repeat HQ in same context | 1,096 | 73 | −93.34% |
| Three warm HQ→selection→battle runs | 3,288 | 219 | −93.34% |

The real localhost HTTP server logs every request, reproduces each checkout's Vercel cache policy and ETag/304 behavior, and asserts no non-local page requests. Repeated baseline included 1,095 HTTP 304s per entry; candidate included 72. Inherited favicon.ico 404: two initial, one on each subsequent navigation. No browser page errors. User path: regular HQ→classic Solo chooser→play, movement, attacks, normal re-entry in one independent profile per build. No Vercel product quota measurements or absolute rollout promises. Reproduce using `node tools/qa-local.cjs cdn-profile-local.cjs ../smog-hq-production` from this worktree.

## Why it happens and candidate boundaries
- Baseline applied `no-cache, must-revalidate` to all resources. First HQ eagerly requested 544 FX, 357 fighter sprites, 51 portraits and 16 monster sprites. Isolated candidate shares one image object per core media URL; loads portraits/monster art on demand, and prewarms stance, walk and attack poses for the actual fighter/lineup, with existing art retained.
- Only unversioned binaries under art/spr/fx/ico/mon/lobby/art and dungeon-world receive 3,600 seconds of browser freshness before revalidation. HTML, JS, CSS and everything else retain mandatory revalidation. Do not make unversioned asset paths immutable for a year. A true long-duration policy requires content-fingerprinted filenames and serving both previous/new revisions while users play. This has not been deployed.
- The candidate still eagerly loads 544 FX from authenticated source, not all of them in the first scene. No claim that cold or whole-account requests drop 90%; only the measured warm scenarios meet it. Further cold reduction should prewarm per-role authored dependencies and prove no first-cast asset loss, not remove art.
- Network code connects directly to the Cloudflare relay via WebSocket and fetches /turn directly from Cloudflare; it shares the pending/success promise for up to six hours, with timeout/fallback on error. Frames/room snapshots are socket messages, not Vercel HTTP polling. Vercel config contains no proxy rewrite. The Worker forwards internally to its Durable Object and talks to Cloudflare TURN, not Vercel.
- The measured build synthesizes audio with Web Audio, with no audio-file request on this journey. The binary rule includes ogg/mp3/wav assets if used later.
- Actual account attribution still needs time-bucketed path, host or deployment attribution, User-Agent/bot and response breakdown versus QA launch history. No package upgrade, production smoke loop or deployment performed here.

References: [Vercel project config](https://vercel.com/docs/project-configuration/vercel-json), [Vercel cache-control](https://vercel.com/docs/caching/cache-control-headers).

