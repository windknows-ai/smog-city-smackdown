# Ultimate candidate 31 — Zhu Yuanzhang original camp

This implements the role-specific primary/independent follow-up clarification only for Zhu. No other global or release changes.

- Opening eligibility is original actual damage ellipse, not the wider camp art or heal radius: 70 forward with native boundary clamp, radius 230 minus 16 plus defender width factor and depth 76. First strike +74 locks eligible defender coordinates only until it settles. Caster still recovers at +78.
- Long-lived second and third pulses remain +130/+186, use live geometry for those already eligible at activation, cannot acquire opening outsiders. Team heal/presentation and F camp use their existing logic.
- Native actual timing, exact boundary X620 versus X620.1, still protected invulnerability, tail-movement escape and no-late-recapture assertions pass. PvE three original hits and no PvP cinematic. Native Q/E/R/F/I checks, field heal clocks and 12 actual browser cinema samples passed.
- Four real linked rooms: movement/jump/dash short primary lock synchronized on both clients; true movement resumes after. Inside and X620 both finish 627.25/627.3; an opening outsider moves in while main strike plays but remains 650/650 through remaining pulses; X621 stays 650/650. Cue IDs match/no page errors.

Reproduce: node tools/original-ult-discrete-followups.js http://127.0.0.1:53171/ yuanzhang --online ; node tools/yuanzhang-redesign.js http://127.0.0.1:53171/. Logs %TEMP%/smog-ult-yuanzhang-fixed.log and %TEMP%/smog-ult-yuanzhang-fixed-native-art.log. Candidate cumulative 31/51.

## Independent F harness follow-up

The old relay all-five test took a second host/guest sample as soon as only the host animation advanced, and foregrounding the host could leave the guest behind. It now awaits each peer advancing past its own first animation stamp on the same cinematic ID before comparing both frozen game snapshots; no game or F logic changes. Two fresh relay reruns passed Q/E/R/F/I including identical frozen game clocks and independently advancing F and I visuals. Logs %TEMP%/smog-ult-yuanzhang-both-wait-{1,2}.log.
