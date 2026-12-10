# Four-fighter private candidate (adds Harry Potter)

Parents: a873332 (private Captain + Iron Man + Doctor Strange) and 54fbede (Harry). Its A4 commit 148cf8b has full stable patch-id 8de916de5bc5e760d2691ff7402625ac1d1e0174, identical to approved 588a117; no unrelated old-roster patches are imported. Existing eight cast IDs for the pair and four Strange cast IDs retain their order. Harry's four cast IDs and one effect ID are appended after the shared legacy and prior-candidate records.

Use `?newKits=private-four` only on loopback. Every test client needs the same URL. Default and non-loopback routes retain all 51 legacy actors in the same order. No production changes or character art acceptance. Same dedicated portrait, combat pose and animation asset blocker.

Checks: use established local Puppeteer path/Chrome and CAP_ORIGIN for the registry and Captain cases, set NW_TEST_KIT=private-four and the respective *_VISUAL flags. Run tools/nw-captain-iron-pair.cjs (combined registry), tools/nw-harry-linked.cjs (Newton A4, catch and return), repeat linked with HARRY_MATCH=ironman (actual guest Q and paid host I), and tools/nw-harry-training.cjs. Run original tools/light-a4-only.js against the no-flag route. Existing Strange, Iron Man and Captain linked runners use the same four-fighter flag.

Verified: registry 51/55/51, Harry versus Newton and versus a guest Iron Man, native Harry PvE/PvP training, and the prior Strange, Iron Man and Captain linked cases. First local A4 automation run saw a 47-entry boot fixture; boot diagnostics on the subsequent full test confirmed the 51-hero registry, 51 x 2 local combat cases, native PvE projectile impact and Musk/Tesla linked press sequences without changing gameplay thresholds.
