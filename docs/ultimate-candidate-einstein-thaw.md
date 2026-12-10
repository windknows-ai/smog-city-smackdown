# Einstein Ultimate: settle on thaw

Scope: Einstein I only, isolated candidate based on 2e25380. No production deployment.

- Original PvP played the existing 107-render-frame cinematic and then scheduled arena-wide damage at combat frame +221. It let the defender move after the cinematic, so damage and the apparent time release did not line up.
- The cinematic still uses the existing duration. The original opposing roster and poses are captured at opening; the approved arena-wide geometry is unchanged. The former 48-base damage packet and its native source/cap/defenses settle once on the first combat frame after the cut-in with the authored release visual. Caster recovery remains +42. Independent target immunity and the original caster protection rule are retained. The obsolete delayed PvP countdown and its extra generic impact freeze at +42 are removed; normal hit feedback still occurs on contact.
- If no cinematic is started (e.g. the inter-cue gap or compatibility path), hold no defender pose and settle on the native +42 wind-up release, with no countdown or arbitrary extra world freeze.
- PvE still starts its recording on +42 and replays the same 120% across tiers 1–5 without freezing enemies or hostile projectiles. Skill damage / caps / R duration are not edited.

Reproduce with two loopback HTTP servers: the candidate argument is its checkout and the control is exact 2e25380. Set NODE_PATH to Puppeteer Core's node_modules directory.

- node tools/einstein-ult-original-characterization.js <candidate>
- EI_NET=1 node tools/einstein-redesign.js <candidate>
- node tools/einstein-pve-delay.js <candidate> <control>

Browser tests use intentional fixed starting health/poses then use the original engine; actual peer tests use two Chromium profiles on one Windows device and native I inputs. This is not a separate-device, human, or production result.

## Evidence summary

- Red fixture: exact baseline hit at +221 and failed the new thaw assertion. Green: near, far edge, airborne far edge, and ordinary dodge each lose 20.2309632 on +0 with the world impact present; independent invincibility has no hit. The no-cinematic fixture settles at +42, with no held-target frames or delayed timer.
- Actual browser relay: both caster seats submitted native I. The baseline mirror HP and both candidate mirror outcomes were 650 → 622. Host settlement was on the first combat step after the cue. Both clients drew the authored impact; a protected target remained at 650 on both boards and its held right input moved on the following simulation frame.
- Existing linked Q/E/R/F, local asset checks and 10 seeded PvE comparisons passed. The R regression still reports 102 pinned combat frames including 90 after caster recovery; deterministic candidate PvE samples match 2e25380 exactly.
