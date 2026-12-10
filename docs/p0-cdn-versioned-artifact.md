# Claude/Dot CDN versioned artifact: isolated proof

Source base: `6c57df2` (current safe CDN candidate on officially released legacy art `cbfe48c`). Comparison fixture: Claude `6a25406`, with only the measured core loader patch applied on isolated `qa/claude-cdn-readonly` (`2729445`). No modification of Claude's source checkout, measure scripts, lobby, dungeon-world, art, gameplay, rules, endpoints, or published deployments.

## Build and cache safety

`node tools/build-cdn-artifact.cjs SOURCE D:/Documents/NEW_OUTPUT [D:/Documents/PREVIOUS_OUTPUT]` emits a complete static application offline. Only concrete emitted members under `_static/<content digest>/` are year-immutable. The digest includes names and actual bytes of every static asset; same bytes deterministically regenerate the same URLs, a content change rotates the manifest URL. Application index remains unversioned and revalidates. Previous artifacts can be retained only if their contents hash to their named digest. No rewrite from stale version to new bytes. Unknown/absent member paths have no immutable rule and explicitly revalidate on the local server. Generated artifact avoids tests and evidence. Build/exact versioning tests are development-only; no claim Vercel has accepted the generated routing files. Retaining prior snapshots adds deployment bytes and file count; sizing and host header checks must precede an authorized release.

`node tools/verify-cdn-versioning.cjs D:/Documents/smog-cdn-qa-temp` verified URL stability, content rollover, simultaneous old/new bytes, refusal of a corrupted old archive, unversioned current HTML/JS revalidation and unknown/absent member exclusion. Full source artifact verified separately through loopback host `tools/serve-versioned-cdn.cjs`; Claude's unmodified `tools/cdn-measure.cjs` was run against it by Node with the local-only Chromium preload. All dynamic paths in the measured routes continued to work under the emitted document base.

## Exact Claude script HTTP counts (localhost, real wire)

| Scenario | Claude 6a25406, reproduced | Isolated safe versioned combined |
|---|---:|---:|
| Cold HQ | 1,105 | 732 |
| Repeat HQ, same profile | 1,104 | 2 |
| Enter dungeon (page nav in Claude measurement) | 1,105 | 104 |
| Choose hero, incremental | 1 | 1 |
| One fight, 25 seconds | 0 | 0 |
| Return HQ (page nav) | 1,037 | 2 |
| Fresh-browser QA, HQ + dungeon | 2,096 | 814 |

Warm HQ is down 99.82% to 2 total, one 304 and one inherited favicon miss. The observed first user journey (cold HQ + portal + choose + fight + return) is 3,248 → 839, −74.17%, not ≥90% whole-session. Original Claude earlier recorded 1,104 return and 2,179 fresh QA; the repeated local baseline differed slightly because his wait schedule does not wait for identical late asset exhaustion. Cold HQ remains above ≤250 and account-wide attribution remains unknown.

Cold success without quality loss still requires a true first-cast-whole registry or other evidence-backed asset plan. Fixed two easy regressions before measuring: splash portrait puppets no longer prewarm six action frames per fighter, and an idle portrait no longer evaluates lazy walk-frame getters before checking whether it walks. All 51 stances and 544 FX remain present. A generic eager FX queue experiment did report 215 cold, but 44 repeat and 572 portal, and does not have cache/first-cast assurance. Together with the separate narrower experiment that lost Jensen/Tesla first-cast paints versus the baseline, it is **excluded**. Do not stage the experimental payload.

## Actual candidate native regressions

Exact cbfe48c-derived artifact: native HQ layers/movement, classic opt-out, classic Solo entry, 51 roles and A4; 51 × 2 A4 native screen modes; genuine linked Musk/Tesla KeyJ four-step A4 via direct permitted relay (all frontend traffic localhost); classic 2-2 Shaman heal 44.2 (full target unchanged), waves 0–2 clear with no browser error, and separate 59 controlled 2-2 fixtures of known monsters with zero stall/exception. Claude's benchmark selects a hero and drives 25 seconds of real input, not a full dungeon clear. No claims about global CDN counts or human acceptance.
