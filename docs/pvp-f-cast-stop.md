# PvP F opponent time stop scoped to cast body

Base: exact CDN game source 4356284. Runtime change: index.html only; no immutable asset, loader, room protocol, F hitbox, damage formula, cooldown/cost, Ultimate or PvE change.

- Record only an actually paid native PvP F; no predictive callback, speculative position write or altered sequential player ordering. Accepted cast sources share the original commit/resume tick (+0) with earlier actions. Opposing live members are stopped together on the next authoritative tick (first F body tick), through the last actual F body tick, then regain command/input on the next tick. A field/projectile/summon does not own the stop and may keep running after it.
- Stop the opposing actor update, not the world clock. Existing defensive states are paused, not rewritten or stripped; damage still uses its original hit/defense logic and actual position. No guaranteed hit, no range bypass, no changing XY after an actor already read it. Caster and teammates are not paused. An already running I is not stopped by this new F logic.
- Opening opposite actor set never captures a late joiner. Interrupted/ceased casts, invalid/left/dead caster, and reset/round end release on the first simulation tick after the native change. F inputs cannot trigger a new cinematic while stopped; held directions can take effect after release. Simultaneously paid F casters both keep running so they cannot deadlock.
- The previous 0.3-second per-hit experimental staging is not included.

## Verified locally with no Production/Preview requests

Native Chromium A/B: Tesla first ray +30 / 12.0072 HP unchanged, cast completes +56, movement +57; Ranger +14 / 7.8624 HP unchanged, cast completes +34, movement +35; Lei Jun closes +22, movement +23 while three gadgets remain alive, first fan +29 / 2.52 HP unchanged. Unchanged exact Tesla PvP I and PvE F traces. Fixture interruption and owner disconnect flag both released at +5. Two actual pre-buffered local F keys committed Tesla/Ronaldo together and both reached +8; actual PvP round reset cleared both stale state and current hold. Carney's native Q reads 409.75 on the shared resume tick, hits the same defender for 2.736, and Tesla F still accepts for 50 EN.

Private localhost Cloudflare Worker and real WebRTC data channels: Tesla host and guest role swaps both released at +57 and native rear/out-of-range defender remained at 650 HP. Four independent team clients saw ally move uninterrupted; both opposing actors held until +56; only in-range opponent took +30 hit (650 to 634); out-of-range one stayed at 650; input resumed at +57. Cast/observer and host published positions on +0 all read 400.25: no earlier experiment's XY rewind.

Run tools/pvp-f-cast-stop.cjs against adjacent exact-base worktree smog-f-resume-control-base. For tools/pvp-f-cast-stop-linked.cjs start existing relay with wrangler dev --local --ip 127.0.0.1 --port 45193 --config relay/wrangler.toml. Harness only injects private local signaling for test HTML, no public STUN or deployed hosts. Focused samples, not all-role playthrough or phone/human latency acceptance.
