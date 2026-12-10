# Ultimate candidate 16 — Tesla / original roster

Isolated branch candidate/original-51-ultimate, parent b405964. No rollout, shared system changes, Phase 3 work, other skill or new roster changes.

## Scope and before/after

- Before: real training red test failed opening target lock. The original code let an initially out-of-range target enter during the lingering tower and lose 8.568 HP.
- After: Tesla's initial discharge uses the existing PvP one-pulse stage (battle frame 12 impact; caster recovered 16 later) for its native weighted 640 ellipse. When this pulse ends targets can move normally. The cast's existing source eligibility ensures only initial eligible targets even qualify for the original lingering tower; each subsequent strike still tests the original area and defenses. Originally eligible near targets continued to take tower damage. A target on the 640 outer edge took the opening pulse but subsequently escaped the tower by moving outside. Stage profile changes no energy, damage, PvE, cap, buff, network wire fields, or other shared definitions.
- As standalone follow-up, Tesla-only pose/case timing samples the existing original artwork against the new impact clock. The prior local artwork harness initially detected a missing 'conduct' pose under the faster cast; the scoped clock fix and sample by animation phase resolved it. No art replaced. The existing five-skill training and render-order regression passes.
- Native test values (test defender fixtures use different character from online): near three damage events total 12.852 HP, exact horizontal edge one hit 5.48352 HP, in weighted depth same as near; out/extra invulnerability/late entrant zero. PvE control compared directly: six hits for 63.597 HP, same first/last timeline and no PvP cue or position lock.
- Two linked Chromium contexts against the ordinary relay: both show identical cue ID, same health (639.8 at native network precision) for near and edge, defender input locked until opening pulse, then both exit cast. Initially outside can move and remains 650 HP. Human test, remote devices/real phone and final release unverified.

## Reproducible checks

- node tools/tesla-ult-lock.js http://127.0.0.1:53171/ --baseline
- node tools/tesla-ult-lock.js http://127.0.0.1:53171/ --online
- node tools/tesla-redesign.js http://127.0.0.1:53171/
- Local files %TEMP%/smog-ult16-original.log, smog-ult16-pulse.log, smog-ult16-art.log.

Candidate Ultimate-only cumulative: 16/51. Not a full character or final project approval.
