# Musk Starship landing readability

Baseline 8592097. Isolated candidate, not deployed.

In actual linked Chrome PvP (guest native I input, one authority cast), the Starship landing painted a full-screen ivory wash over both sides of the arena. Native Canvas interception saw effective opacity .20, .14, .08, .02 while the landing effect was present on both peers. This wash reduced contrast outside the impact area even though the landing already has dedicated local exhaust/impact assets.

Removed only the second white screen wash from the landing. The themed cinematic, casting cue flash, localized landing visuals, shake and sound remain. No timing, hit detection, damage, stage or protocol changes.

A/B normal linked PvP confirmed that the landing wash is gone while normal cast flash and the original film continue. Reduced-motion candidate also saw no wash. Both peers returned idle with the same HP on all three runs (host 629.714, guest display 629.7); zero page errors. In native single-client PvE training, normal/reduced-motion A/B each retained visible landing effect and 601.7 target HP; only before/normal had the landing flash.

Musk redesign checks passed in both modes across all five skills. The native Ultimate range/depth/protection/late-entry/PvE checks and original densest-cluster/weak splash characterization passed. This is a visual regression fix, not a final character acceptance.

Local evidence: musk-flash-long-before and musk-flash-long-after-{no-preference,reduce} (real paired Canvas traces and PNGs), musk-flash-pve.json (solo A/B).
