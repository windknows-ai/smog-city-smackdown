# Hawking I: opening aim and eligibility

Candidate from 2e25380. No deployment or complete role/policy acceptance.

- In PvP, authority commits the existing aim direction, the exact ellipse center at cinematic opening, and opponents inside the native damage ellipse. Delayed warning, pull, and collapse use that committed origin and cohort. A later entrant receives neither Hawking I pull nor damage. Existing grounded pull, native damage predicate, protection, damage tuning/cap, cadence, and all PvE behavior are retained.
- The commit-only stage does not pin targets, add a global cast gate, or change post-opening caster recovery. A defender inside at opening may still move out before collapse. A different role's existing pose holds are not changed.
- There is no separately damaging opening impact: the lone collapse remains at +221, caster recovery +78, and the warning stays visible until collapse. The candidate therefore fixes opening aim/cohort, but is **not** complete if the policy must guarantee a primary hit on opening targets. Recommend explicitly preserving the warned field as a delayed, avoidable collapse, or separately approving an opening damage change; do not add 143 ticks of defender lock to force a pass.

Evidence (Windows Chrome, seed/position fixtures, independent browser contexts for PvP; no real human/phone evidence):
- Baseline failed the post-press Down assertion with 17.41824 damage; baseline also struck a late entrant for 17.41824. Candidate native 10 cases passed: X736 in, X736.1 out, untouched invulnerability, new entrant excluded, originally eligible mover escaped, and native PvE 51.84 without a PvP cut-in. Neutral and Down-after-I held both warning/collapse at X490,Y400. Down held at opening placed both at X490,Y454.
- Two real linked clients passed five scenarios: stationary inner target 650 to 622 on both; X736 defender walking to X930 stayed at 650; stationary outside 650; opening outsider walked into X645 and remained 650; guest aim changed during the cinematic yet both clients rendered the horizon at X490,Y400, target remained at 650. Both peers received matching cue IDs and host/guest HP, no browser errors. In a separately observed inner-position walkout, the native pull held the defender until damage and later movement reached X930; only the rim run demonstrates escape before damage.
- Existing five-slot Hawking linked suite passed Q/E/R/F/I and rendered authored effects on both peers; Altman adjacent native first-ring regression passed.

Run against an isolated localhost server for this revision:
  node tools/hawking-ult-opening.js http://127.0.0.1:54433/ --online
  node tools/hawking-online.js http://127.0.0.1:54433/
  node tools/altman-ult-opening-ring.js http://127.0.0.1:54433/
