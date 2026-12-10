# Original 51 Ultimate candidate 40: Da Vinci

Rollback and A/B baseline: `607f936`. Isolated browser candidate; not merged or deployed.

## Narrow behavior

- Standing casting origin, existing two-thirds-width weighted XY acquisition range, and eligible opposing IDs are captured when PvP I opens. The existing nearest/cap priority chooses the first marked seat; other opening-eligible opponents are not held for that attack.
- The first warning is still +43, its damage at +61, and the opponent's hold ends on the +61 contact frame. Normal caster recovery remains +78. It does not capture a late entrant. Existing independent protections and cast budget are unchanged; falling outside a later patch still misses.
- The first following warning is +62 and its hit is +80; subsequent warnings retain eight-tick cadence and every patch retains its native 18-tick warning and fixed shape. In the original engine this standing recurring effect already deals damage without imposing flinch, so no unnecessary native recovery or extra timeline delay is introduced. Only opening-eligible opponents can receive subsequent marks, with the original live range and target priority.
- No non-Da Vinci behavior, PvE rules, artistic assets, raw damage, costs, cooldowns, geometry or other skills intentionally changed. The Da Vinci ultimate's bilingual description explains the PvP first/later distinction.

## Evidence
- `tools/davinci-ult-locked-opening.js --online`: nine native traces and four genuine relay paired rounds, including each peer as defender. Actual input applied while the first mark existed left the defender at the opening X/Y/Z through +60; damage and release both +61. On the next warning, actual host/guest dash started at +63/+64 and the +80 contact missed. Both peers agreed on cast ID and HP. Exact X760 inside, X800 entrant never marked or damaged, independent protection checked, reset and departed-target fixture safe; PvE kept all 15 hits at +61,+69,…,+173, no PvP pause.
- `tools/davinci-ult-team-live.js`: four real relay contexts. Authored nearest X430 took first contact and KO at +61, only alternate opening-eligible X550 received the distinct +62 mark, began moving at +65 and avoided +80. Teammate unaffected; all four peers agreed. HP=1 was initialized to exercise genuine stage KO.
- `tools/davinci-commitment.js`: unmigrated native PvE warning/impact frames, old patch miss/no target substitution, and unchanged PvP stationary cast cap 24.5.
- `tools/davinci-redesign.js --online`: 12 native effect/position/HP traces, matching wire/rendered F and I, actual Q/E/R body effects, firewall wall pin and tank front/rear behavior, and matching follow-up warning/whiff images on both peers.
- Evidence logs and F/I screenshots on the test machine: `%TEMP%/smog-davinci-ult-candidate/`. One host machine ran isolated browser contexts linked through the room relay. Human-controlled matches, true mobile devices, full roster same-build regression and production are not claimed.
