# Lee Chong Wei: remove the monitor-only I exit grant in private PvP

On isolation base `2fc1c1b`, native linked play reproduced 30 frames of invulnerability beginning after the 18 visible monitor ticks. The Lee-specific I only starts a timed rescue monitor; it didn't grant this protection. Shared `ultTick0` overwrote `p.inv=30` at every standard exit. The scoped opt-out is declared only in Lee's existing `HULT` entry and read only at this PvP exit. The previous invulnerability value is left intact, not reset or reduced; existing launch/cast stages, enemy targeting, heal, movement, dash and defense are unchanged. PvE and unflagged heroes retain the original exact write.

## Physical localhost evidence

- Baseline instrumented exact transition failed with `30 !== 0`. New two-browser duel: Q/E/R 5.2 each (R shield 8), F 10.4 and paired lift/release sprites, I nonlethal trigger brought Lee to 93, physical movement back plus I healed 9.6, no opponent loss from I. Direct authoritative trace `ult t19 inv0 -> idle t0 inv0`, ordinary and special hit gates both allow vulnerability. Fixture with independently present 6 inv frames at exit retains all 6 and both gates remain protected; a separate real dash check retained normal behavior.
- Reversed ownership used actual guest I input: host authoritative trace again `ult t19 inv0 -> idle t0 inv0`, both peers settled to idle and painted the existing body (22 draws each in this run).
- Four local 2v2 clients repeated Lee's support Q/E/R/F/I; R shield 8, I threshold 88.9, ally heal 9.6, all peers saw authored rescue frames.
- Lin Dan two-client replay passed original Q/E/R/F 10/6/8/16 and I peak 34, outside 0; two-stage timing and paired art retained. Lin's R is a physical cast with a staged crossing projectile. First Lin repeat had an existing room-join exception (`str` uninitialized in the error handling), no opponent connected; clean rerun passed, so lobby reconnect robustness is not claimed.

Evidence under `Dot-QA/new23-lee-exit-fix` (`before`, `after`, `guest`, `teams`, `lin-repeat`). Original default roster remained 51 and nonloopback newcomer opt-in disabled in the Lee duel harness. No new art, hosted traffic, public build or final acceptance.
