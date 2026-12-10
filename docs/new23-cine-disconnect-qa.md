# Private New-23: disconnect during an already accepted F or I

Runtime `834decb` as carried through the QA-only base `3bd9405`. One independent two-browser local pair per row, real Rock guest keyboard input against Odin. Starting positions, HP and energy are controlled fixtures; the rest goes through the real room reconciliation, input and settlement paths.

| Action | Verified at interruption | While guest offline | After rejoining |
|---|---|---|---|
| F | Both browsers saw the same cue; physically closed 1 relay socket and 2 RTC data channels while F cue still active | Authoritative host detected grace; F settled 10.5 and cast count 1 | Same UID/peer/room/round/role, converged HP, no stale cue or extra hit, physical guest movement worked |
| I | Same, while I cue still active | Host detected grace; I settled 18.9 and cast count 1 | Same identity and fresh movement, converged HP, no stale cue or extra hit |

Use `NW_RECONNECT_CAST=beam` or `ult` with `tools/new23-loopback-relay.cjs tools/new23-cine-disconnect.cjs private-twenty-three-mechanics <D-evidence-dir>`. Each used real localhost relay (3 underlying connections), no hosted requests; unknown networks were denied. Evidence `Dot-QA/new23-cine-disconnect/{beam,ult}/{reconnect.json,node.log}`. Prior [23-fighter matrix](new23-integrated-linked-evidence-matrix.md) remains distinct from this one-role representative disconnect check. No claims for other fighters' F/I disconnect behavior, fresh app launch, prolonged offline timeout, devices, WAN, or visual sign-off.

Packaging observation only: the private runtime checks loopback host, exact development port and explicit query, but the current release ignore rules do not list `art-review/`. Do not package this QA tree: inactive gameplay flags are not a guarantee that unapproved static PNGs are excluded from deploy artifacts. No change to release configuration or deployment was made.
