# Picasso Ultimate — delayed capture of the canvas target set

Isolated original-roster candidate. Characterization only; no runtime, art, balance, shared hooks or deployment change.

- Native canvas targets are chosen at +42, not at opening cut-in. Exact X760 boundary qualifies; X761 does not. After the initial canvas captures a defender, the original fixed target-list behavior already works: exiting later cannot avoid its settled hits, and entering later cannot join the list. PvP neutral trace has nine impacts up to the original 28 cap (last at +211), while caster recovers +78 and native hurt ends around +190; native field lasts through +341. Independent invulnerability remains preserved. PvE fifteen impacts, last at +331, no PvP cinematic.
- Four dedicated real two-client tests: opening inside walks out before +42, remains 650/650; opening outsider moves in before acquisition, takes 28 (622/622); exact edge 622/622; stationary outside 650/650. Cue IDs match and no page errors. Original PvE/PvP 15 traces, painted Palette variants, and legacy Q/E/R/F/I real dual test separately passed.
- Moving selection alone could fix the acquisition gap but would not prove full true lock through the native extended phases. Extending caster recovery or the opponent's native control until the final canvas pulses changes gameplay. No such change, no general lingering-effect exception, and no pass count added.

Reproduce: node tools/picasso-ult-original-characterization.js http://127.0.0.1:53171/ --online ; node tools/picasso-redesign.js http://127.0.0.1:53171/ --online. Logs %TEMP%/smog-ult-picasso-{characterization,old}.log. Count remains 29/51.
