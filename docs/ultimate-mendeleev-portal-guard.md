# Mendeleev first-cell portal lock and Ronaldo relay-fixture boundary

Separate isolated successor to `d5f16f5`. Original Mendeleev candidate `2d2cbaa` remains pinned; no production or merge.

## Role-only position correction

Four genuine relay contexts reproduced a complete-frame pose violation at +66 on the old build. The defending ally Gates's live Q moved an opening-eligible first-cell target from X430 to X760 after the per-player movement update. The end-of-step state was X760 until the next simulation step restored X430. The target still took the original +88 hit, so a damage-only check missed this issue.

The only runtime change adds the existing Mendeleev-specific pose list to the existing final step's position reconciliation condition. The portal still executes, with original visual destination X760, barrier +6 and independent 10-tick protection; the actual defender X/Y remains at 430/401 through +87. First cell hits and unlocks at +88. The same live portal moves that defender normally at +107 after release and preserves protection. The other roster roles, F, PvE, gameplay timings, damage and cap are unchanged.

Reproduce: `node tools/mendeleev-ult-portal-position.js http://127.0.0.1:53343/`. Old failure log `%TEMP%/smog-md-real-portal-red.log`; new logs `%TEMP%/smog-md-pose-guard-verified/`.

## Test-only Ronaldo correction

The older pinned integration contains a genuine failing test assertion, not reclassified as a pass. Its guest wait varied the time between seeding 101 protection and the actual opening. Both results reproduce on the older `0ea8508`: opening 94 makes near target still protected at +93 and ends with [800,765]; opening 93 makes it legal at +93 and the final original ball returns to hit near at +101, ending [794,765]. Older raw logs and both prior/current rounds stay preserved in `%TEMP%/smog-cr-fallback-53342.log`, `smog-cr-fallback-53340.log`, and pinned integration `smog-ult-combined-2d2cbaa`.

The successor now has both explicit, deterministic fixture cases, counting protection from actual I opening. No Ronaldo runtime, hit timing, target logic, damage or independent protection rule changed.
