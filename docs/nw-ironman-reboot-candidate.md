# Iron Man reboot: isolated candidate

Branch: candidate/23-ironman-reboot (base 79025df); opt in on loopback with ?newKits=ironman. No production deployment, original 51 roster without the flag. This is not a complete art candidate or an accepted new character.

- Q places the first repulsor relay and E places the second magnetic relay, with rooted contact. R gives up to the configured shield and shifts the nearest active relay behind the caster.
- F requires a live relay, draws the two-relay line (or caster-to-relay fallback), and resolves its delayed line once. Leaving the range works; ordinary dash invulnerability alone does not. No relay: no energy spend, cooldown, or cinematic.
- I keeps one relay anchor and follows the caster's other endpoint after opening; PvP admits only the opening in-range targets, once per cast. PvE runs without global stop. Passive Device Handoff grants 4 energy on a different qualifying skill within the follow-up window, at most once every 7s.
- Two newly generated standalone relay/fireline assets only; no abandoned prototype art, no dedicated approved portrait, and no approved combat Sprite. Standalone key skill effects do not count as character art approval.

Evidence: run node tools/nw-ironman-line.cjs; node tools/nw-ironman-training.cjs; and IRON_VISUAL=1 node tools/nw-ironman-linked.cjs with the existing Puppeteer-core installation. Evidence covers deterministic interpretation of the line geometry, native keyboard simulation, two live local Chromium clients and decoded asset draws on both clients. Native I outsider moved into the later beam without taking damage. Local PvE single relay F hit, I hit, shield and no world stop verified.

Outstanding: approved art and character animation, visual comparison to the original 51, broader real-player/mobile/controller/lag tests, PvE dungeon enemy and Boss matrices, final integration and release. No roster credit for this isolated slice.

- Additional Chromium native-keyboard regression (unchanged gameplay): each Q/E relay was observed live, then allowed to expire naturally. F and I denied both expired-device setups; both left 199 energy, no F cooldown, target 400 HP and no visual effect. Restarting training with a live relay also blocked I and cleared device state. Existing PvE F/I/range/shield and PvP opening outsider tests passed in the same run. No new linked, human, phone or full-dungeon coverage.
