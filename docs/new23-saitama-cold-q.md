# Saitama cold first-Q visual continuity (isolated private eighteen)

Base: `860a84c`. The normal cast lasts 14 simulation ticks and hits at tick 3. Original cold traces and a two-browser render suppression control show the cast can finish between actual displayed frames (or network snapshots), even though both see its existing contact ink and the same 10 HP loss. The first drawn frame can therefore be idle. Successful playback when only the cast-state paint is suppressed and no assets are manually decoded confirms that missing decode is not required to reproduce this failure. This does not isolate the exact original OS/GPU stall source.

The fix is Saitama-only and render-only. If the original replicated Q contact is live and its punch body did not paint yet, an idle actor may draw the existing authored Q sprite on the next rendered frame. The actor, cast, facing and contact origin must still match, and the effect must still exist. A local per-effect weak set prevents repetition; a normally drawn contact gets no extra hold. No new resources, advance prefetch, state, timer, network payload, balance changes, damage delay, or stale attack pose over movement, recovery or a competing attack.

| Test | Result |
| --- | --- |
| Exact base, forced simulated short-cast render loss on both browsers | Both had contact ink and 10 damage, zero Q body paint. Expected visual assertion failure. |
| Candidate, same forced fixture, fresh browser contexts, no manual image decode/preload and no warm-up Q | Both Q body and ink drawn despite zero cast-state frames rendered; all six physical Q/E/R/F/short-I/long-I fixtures passed (10/8/4/18/35/35). |
| Candidate, normal fresh contexts with no skip or warm-up | Same six pass; captured the first actual Q body draw from both Canvas outputs. |
| Candidate, physical warm replay | Same six damage, pose and effect checks passed. |

All Web entry and resources localhost with external HTTP blocked. Peer transport used a distinct randomized private room. The frame suppression harness changes only the test render callback, not host/guest simulation. Art and asset-ready state continue to be produced by the game. Captures and logs: D: QA folder `new23-saitama-cold` (including forced-final and native-cold-final first authoritative drawing PNGs).

Limits: the patch only covers a render that resumes while the live authored contact effect is still present and the fighter remains in the matching location. It does not change generic offscreen/low-FPS scheduling and is not a human or physical-phone acceptance. Local candidate only; no Preview/formal release, lobby, or PvE changes.
