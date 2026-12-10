# Pony Ma Ultimate — open-position versus Read/Reply timing

Isolated original-roster candidate. Characterization only; no gameplay, art, shared rules or deployment change.

- Original Read acquires and caster recovers at frame 42. PvP last frame of hurt in fixed fixture was 130; Reply impact is at 221. The Reply already keeps its marked set after Read: an entrant after that acquisition receives no damage, and a marked fighter keeps receiving the original reply even after exiting range. The missing lock is at opening, and applied control does not hold player actions until impact.
- All five new linked peer cases pass their characterization assertions and share cue IDs. Opening in-range X745 walks out before Read and remains 650/650; opening outsider X770 walks in before Read and takes 21.26784 HP (628.73216/628.7). Already-read target can actively walk to X930 before Reply and still takes 20.064 (629.936/629.9). Exact stationary opening edge X760 qualifying vs X761 never hit. Independent invincibility remains protected; PvE still native 14 damage at 221, no PvP cue. Legacy actual dual PvP five-slot and authored pose/effect test passes separately.
- The safe temporary native application interval ends at 42 because printed role behavior explicitly says the caster can keep fighting during accumulation. Keeping him in Ult until 221 or effectively doubling the defender's live PvP hurt/control would be a material timing/balance change. A tuck-in opening-only snapshot would not make the whole I pass. No runtime changes, 29/51 unchanged.

Reproduce: node tools/ponyma-ult-original-characterization.js http://127.0.0.1:53171/ --online and node tools/ponyma-online.js http://127.0.0.1:53171/. Logs %TEMP%/smog-ult-ponyma-{characterization,old}.log.
