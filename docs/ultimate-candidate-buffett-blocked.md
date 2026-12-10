# Buffett Ultimate — extended dividend field versus opening eligibility

Isolated original-roster candidate. Characterization only; no changes to gameplay, balance, art, shared rules or deployment.

- Native PvP first pulse is +71, then +131/+191/+251/+311; recovery +78. An opening inside defender who stays in an undisturbed field receives all five impacts up to 24.5, and no native self-inflicted knockdown was observed. The original reported self-knockdown loss cannot be reproduced in this candidate fixture. Do not infer that unrelated down/protection restrictions should be disabled.
- Exact ground X radius 235 plus target body contribution 0.4 times width qualifies; one tenth outside does not. Actual hit checks require height below 49. Independent invulnerability takes zero. PvE receives all five native hits (46.827 in this fixture) without the PvP cue.
- Late entrance after frame 95 takes 19.95084 across four stages; leaving the opening area after the first attack restricts loss to 4.914. The field's original ongoing presence and ally healing are deliberately not overridden or designated a general exception.
- Dedicated real host/guest inputs confirm: remaining inside drains 646.22 after first to 630.722/630.7; opening inside then leaving holds at 646.031/646; outside staying outside stays 650/650; opening outside then walking in after recovery takes 16.254 HP (633.746/633.7). Matched cue IDs, no page errors.
- The old five slots and full relay checks pass separately, including all five real Internet-relay stationary dividends with matching HP. This does not certify current opening-only eligibility.
- The current shared stage expires with caster recovery. Keeping the caster in Ultimate through frame 311 or compressing the dividend cadence are not safe fixes. Treating later dividends as independent effects, or separating caster recovery from opening-reservation lifetime, requires an explicit design decision. No such change was made.

Reproduce: node tools/buffett-ult-original-characterization.js http://127.0.0.1:53171/ --online and node tools/buffett-performance.js http://127.0.0.1:53171/ --online. Logs %TEMP%/smog-ult-buffett-{characterization,old}.log. Count remains 29/51.
