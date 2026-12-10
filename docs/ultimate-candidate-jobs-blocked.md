# Jobs Ultimate — dynamic second reveal does not meet opening-lock rule

Isolated original-roster candidate. Characterization only. No runtime, assets, balance, shared rules or deployment edits.

- Native tier I: first reveal/impact at 42, caster recovers at 78, second reveal/impact at 183. Both existing reveals are centered on the caster when triggered; this is explicit in the current skill description.
- Stationary inside and exact X760 edge lose 35 under the normal cap; X761 outside loses zero. Moving an opening outsider inside after recovery produces a second hit (27.846); moving an opening inside defender out loses the second hit (16.38 instead of 35). Moving only the caster after recovery also relocates the second reveal from X120 to 440 and newly hits a stationary opening outsider (27.846).
- Real two-client input reproduces both cases: target runs to X930 after first hit and stays 637.4/637.4; stationary opening boundary X760 is itself knocked to X778 by first reveal and also stays 637.4/637.4; fixed outside X761 stays 650/650; with stationary opening outsider X840, guest Jobs walks after recovery to X486 and second reveal lowers the defender from 650 to 628.58/628.6. Matched cut-in IDs, no JS errors.
- Normal independent protection is retained; PvE two native impacts 21 and 35.7 (56.7 combined), no PvP cinematic. Existing legacy full slot host/guest and native/pose traces passed separately.
- A local snapshot could solve first-reveal opening eligibility only, not establish full-I acceptance. Anchoring the second reveal to activation would explicitly remove the legacy cast-and-reposition behavior. Preserving a separately placed second zone while also forbidding it from hitting any opening outsider would change whom it can target and requires a design decision. Extending the cast to 183 would also remove the repositioning opportunity. No such behavior changes were performed.

Reproduce: node tools/jobs-ult-original-characterization.js http://127.0.0.1:53171/ --online ; set JB_NET=1 for node tools/jobs-redesign.js http://127.0.0.1:53171/. Logs %TEMP%/smog-ult-jobs-characterization.log and %TEMP%/smog-ult-jobs-old-online.log. Count remains 29/51.
