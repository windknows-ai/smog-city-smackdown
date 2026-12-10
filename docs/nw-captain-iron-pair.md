# Captain America + Iron Man: isolated paired candidate

Parent candidates: 47e23ed (Captain), f22e76c (Iron Man), common historical base 79025df. This intentionally combines only these two, not all 23 or current production, and does not include the separate A4 update from Harry's branch.

- Reconciled the shared F dodge handling, I cast/impact entry, cinematic preflight and candidate enrollment without changing either kit's damage, bounds, energy, or local art. Both can be selected together with `?newKits=captain-iron` on loopback only. The no-flag and emulated non-loopback pages keep 51. Use the same URL for every client in a candidate-only test room, not a production or single-character room.
- The first combined registry test exposed a real index issue: the new effect registration landed before the last legacy DOM-ready effects; new cast tags likewise landed amid the legacy cast table. Both are now appended after the canonical entries. The network comparison verifies that the complete 266 legacy effect IDs retain their indices and both legacy cast and roster order preserve their prefix/order.
- Dedicated portraits/pose sheets are still missing. The defensive ward and Iron device/Crossfire are existing candidate originals, not complete visual acceptance; no deployment.

## Run locally

Serve this worktree on a loopback HTTP port (defaults: CAP_ORIGIN http://127.0.0.1:53927/). Use `SOLO_PUPPETEER` to point at Puppeteer Core and optionally set `CHROME`. Set `NW_TEST_KIT=captain-iron`, `CAP_VISUAL=1` and `IRON_VISUAL=1` before running:
- `node tools/nw-captain-iron-pair.cjs`: default/non-loopback legacy route and pair registry, shared effect and cast ID stability.
- `node tools/nw-ironman-line.cjs`: fixed-anchor XYZ line geometry.
- `node tools/nw-ironman-linked.cjs`: Iron Man versus a guest using Captain in the same paired runtime.
- `node tools/nw-captain-linked.cjs`: four linked Chrome seats, actual Captain I ward and F cue, paid manual launch versus timed retirement.
- `node tools/nw-ironman-training.cjs` and `node tools/nw-captain-training.cjs`: native keyboard training and PvE checks, including Captain's original classic Solo first wave and Iron Man's relay expiry and clean session reset. The probes are not human/device tests or connected-dungeon acceptance.
