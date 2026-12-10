# Picasso and Pony Ma — isolated PvP I opening acquisition

Base: `2e25380`. Scope is the two I skills, not their Q/E/R/F, the roster, or production.

The existing opening cue is now the point at which targets in the true original automatic range (elliptic 640 horizontal / 400 depth) are acquired in PvP. Concrete protections prevent acquisition; dash i-frames alone do not. The newly entered player cannot be added to an old cast. Until frame +42, an acquired target keeps opening X/Y/Z without advancing movement; normal defense clocks continue. The shared cinematic still works the same, and the short reservation does not block an unrelated player's available cinematic. The pose reservation ends at actual acquisition, not at final damage. Existing on-acquisition statuses, effect timing, and later defensive settlement remain.

- Picasso: canvas acquisition +42, damage ticks +51 through +211 in the tested neutral PvP fixture (nine ticks, 28 capped loss); caster recovers +78. Native PvE identical to base in the pinned fixture (15 ticks, 104.429325 summed damage, no PvP cue).
- Pony Ma: read acquisition/caster recovery +42; an already marked fighter remains the same target for reply at +221 even after position changes. Native PvE unchanged in the pinned fixture (14 damage, no PvP cue).

Deterministic Chromium tests cover in range, inclusive edge, outside edge, late entry/exit, airborne, long defense, defense active only at the opening, and unchanged PvE. Replay on an isolated localhost preview with:

```
node tools/picasso-ult-opening-lock.js http://127.0.0.1:53424/ --online
node tools/ponyma-ult-opening-lock.js http://127.0.0.1:53424/ --online
```

`--online` uses two real Chromium profiles and the existing relay. These tests do not certify phone/physical-device behavior, whole-roster final acceptance, or a deployment.
