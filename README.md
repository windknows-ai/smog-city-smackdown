# Smog City Smackdown

A city-sustainability beat-'em-up made for a hackathon. Pollution monsters leak CO₂, CH₄ and NO₂ when you hit them. Catch the gas before it escapes, clean up the city's air, and watch solar panels, wind turbines and trees fill the skyline.

**Play:** https://smog-city-smackdown.vercel.app

## Features
- **Menu:** Solo (roguelike run), Host Online, Join Online, Heroes, Settings and the Seed Vault. One player per computer.
- **Training Camp** lets you practice under PvE or PvP rules. Spar with a monster or fighter, adjust an ally dummy's starting HP, add 100 energy or keep it full, and track damage and combos. Use **M** to hide or show the training menu. Training does not affect your Solo save.
- **Solo is a roguelike run** (autosaved: refresh or leave and pick **Continue** on the solo screen):
  - **Stages 1-1 to 3-5** across Litter Street, Rush Hour and Smokestack Row. x-1 and x-2 are fights, x-3 is a market, x-4 is an elite stage, x-5 is a boss.
  - **Start with basic attacks and Q.** Q is unlocked from the start; E/R/F are locked until you buy their skill scroll at the market, and the ultimate unlocks after beating the 1-5 boss.
  - **Credits** drop from every monster (bosses 40, mini-bosses 15, elites +3), 10 gas = 1 credit, plus a stage bonus. 1-1 and 1-2 always pay enough for the first scroll.
  - **The market** sells your hero's skill scrolls (I 90, II 140, III 200: each level adds damage and cuts cooldown), a health pack, an energy cell and rerolls, plus a free choice: rest (30% HP) or a blessing.
  - **Blessings** come from the market, after each boss, and in Solo after every x-4 elite clear. Choose one before the boss. Blessings last the whole run.
  - **Nine bosses**, three per world; the run's seed picks one for each x-5:
    - Litter Street: **Goblin King** (minions shield him; dodge his boomerang crown), **Garbage Truck Beast** (bait its charge into a wall to stun it and break its armour), **Plastic Jellyfish** (cut its tentacles to drop it to the ground).
    - Rush Hour: **Exhaust Titan** (a heat meter; it explodes at 100, and 💧 Flow hits cool it down), **Gridlock King** (calls traffic; on a red light, stand still), **Oil Tanker** (leaks oil; 🔥 Energy sets it on fire).
    - Smokestack Row: **Smog Golem**, **Smokestack Trio** (a fallen stack relights at 50% unless all three go down together), **Chemical Baron** (switches element at 66% and 33% HP).
  - **Monsters get tougher every stage** (about 11× HP and 2.4× damage by 3-5). After 3-5 you can loop back to 1-1: every loop multiplies their HP ×3 and damage ×1.6 again.
  - **No wave-clear healing.** Heroes without a heal of their own recover 2% HP per K.O. and slowly regenerate out of combat up to half HP.
  - **Money heroes:** Jack Ma gets 10% off and an extra scroll at every market (his skills hit 10% softer); Mark Carney earns 8% interest on saved credits after every stage (up to 20).
  - Dying ends the run; your best result is shown on the solo screen.
  - **Gear:** every market also sells one piece of gear (two from loop 2), tiers I to V: Recycled Gloves (+damage), Solar Vest (+max HP), Filter Mask (−damage taken), Spare Battery (+energy gain), Wind-up Watch (−cooldowns), Coin Magnet (+credits) and Herbal Thermos (heal on every K.O.). Higher tiers appear in later worlds, and each loop adds a higher tier.
  - **Affixes:** elites get 1 affix (2 in Smokestack Row) and one more per loop: Swift, Armored, Vampiric, Volatile (explodes when it dies) or Regen. From loop 2, bosses and mini-bosses get affixes too: Berserk (faster and harder-hitting under 50% HP), Split (two elite monsters burst out when it dies), Armored or Regen.
  - **Seed Vault (permanent):** beating a boss earns seeds, and so does getting far before you fall. Spend them on the title screen: Deep Roots (+max HP), Compost Power (+damage), Seed Money (starting credits), Sunrise (starting energy) and Old Growth (a free blessing at the start of every run).
- **Online rooms:** 4-letter room codes. The room opens on its rules: the host picks the mode (co-op, PvP free-for-all, PvP 2v2) and the settings first, then everyone picks fighters on their own screen. Your own fighter gets a ring and an arrow.
  - **Co-op is a roguelike run too** (the default; "Classic waves" is still there). The team goes 1-1 to 3-5 like solo. Credits are shared (monsters drop more with more players), but every hero has their own skill levels, gear, blessings, HP and energy. At the market everyone shops in their own column with their own keys and picks READY. Blessings from the market are chosen when everyone is ready, and fallen heroes come back at 30% HP on the next stage. Local co-op (same keyboard or gamepads) works the same way.
  - **Classic co-op waves:** choose the level (Litter Town, Rush Hour, Smokestack Row; 7 waves and bosses each) and the difficulty (Easy to Nightmare).
  - **PvP (free-for-all or 2v2):** lineup battles. BO1, BO3 or BO5 means 1, 3 or 5 fighters each. A K.O.'d fighter is replaced by the next one in the lineup. The winner stays in with the HP they have left, and whoever runs out of fighters loses. Custom round time, fighter HP, damage, start energy, hazards and trash can. There is one trash can in the arena, and a new one appears 8 s after it breaks.
  - **PvP role damage:** Pure DPS 100%, Control 80%, Pure Tank 70%, Support 65%. Role damage affects basic attacks, skills, ultimates and cast caps.
- **Taunt:**
  - Co-op: monsters focus you for 5 s (75% of nearby monsters switch to you) and attack you 30% more often.
  - PvP: a 1.7 s bait. If nobody hits you, you get +12 energy. If you get hit, the taunt ends and the hit does ×1.5 damage.
- **52 fighters.** The expansion adds Qin Shi Huang, Zhu Yuanzhang, Lu Bu, Guan Yu, Stephen Hawking, the Wright Brothers (one duo), Sam Altman, Naruto, Gojo, Sun Wukong, Zeus, Odin, Kylian Mbappe, Oppenheimer and Max Verstappen. New fighters feature original card art and animated canvas combat models. Original roster: Each has a detailed story, four skills, an ultimate, a basic attack that fits who they are, and a signature passive tied to their life story. Key art, in-game sprites and VFX textures were drawn with Codex. Every fighter has a real four-frame walk cycle drawn by Codex (heel down, leg passing through, other foot, back again), blended frame to frame, plus stance, wind-up and strike keyframes for attacks that crossfade instead of snapping. Every skill takes on its hero's own look with painted elements drawn by Codex: Mozart casts golden music notes, Newton apples, Carney maple leaves, Picasso paint, and each skill shouts its own name. The Heroes screen shows the full key art in HD, every hero's element on its skill emblems, the passive, and the ultimate. All skill cooldowns are 30% longer than in earlier versions. Ultimates open with an anime-style cut-in. **Real swings:** every attack plays a stance / wind-up / strike keyframe drawn by Codex, so staffs, signs and gavels are actually swung. Only the inventors fight at range (Musk, Tesla, da Vinci). The scientists Newton, Einstein and Curie throw their discovery on a combo finisher. Everyone else fights up close, and their element bursts out where the hit lands.

  | Fighter | Basic attack | Signature passive (from their story) |
  |---|---|---|
  | Eco Ranger | swings the leaf staff | **Park Patrol**: Smog City's last park ranger knows every trail: Gale holds 2 charges, and every 8th hit plants a sapling that heals allies standing near it. |
  | Elon Musk | mini rockets (ranged) | **Reusable Rockets**: SpaceX boosters land and fly again: Rocket Launch holds 3 charges, and every ultimate refunds 30% of the energy it cost. |
  | MrBeast | melee swing, cash bursts on hit | **Biggest Giveaway**: Gives it all away on camera: a quarter of the energy he earns is handed to every ally too, and every 10 K.O.s drops a free health pack. |
  | Greta Thunberg | slams the protest sign | **School Strike**: Began alone outside parliament every Friday: holding her ground for 1 s builds Strike (+6% damage each, up to 5). Getting hit halves it. |
  | Mark Carney | melee swing, maple leaves burst on hit | **Compound Interest**: Governed the Bank of Canada and the Bank of England: banked energy earns 2% interest every 2 s (up to 8 at a time). |
  | Lei Jun | melee swing, sparks burst on hit | **Value for Money**: Built Xiaomi on honest prices: his ultimate costs only 80 energy per bar, and every skill recharges 20% faster. |
  | Cristiano Ronaldo | kicks; finishers shoot a football | **CR7**: Number 7 and a famous leap: every 7th hit is a SIUUU strike for double damage, and he jumps 25% higher. His finishers shoot a football. |
  | Jack Ma | melee swing, parcels burst on hit | **Double Eleven**: Turned 11.11 into the world's biggest shopping day: every 11th hit refunds 11 energy and takes 1.1 s off every skill. |
  | Ma Huateng | melee swing, chat bubbles burst on hit | **Network Effect**: Built an app a billion people use: Messenger Drone holds 2 charges, and he deals +8% damage for each ally alive (solo: each foe nearby, up to 4). |
  | Donald Trump | slams the gavel | **You're Fired!**: The Apprentice catchphrase: his hits finish off any non-boss monster under 15% HP, and deal ×1.4 to fighters under 25% HP. Takes 25% less damage. |
  | Joe Biden | melee swing, ice cream bursts on hit | **Comeback Kid**: Ran for president three times before he won: under 40% HP he deals +30% damage and charges energy 50% faster. |
  | Isaac Newton | melee swing; finishers throw an apple | **Falling Apple**: An apple fell and gravity made sense: every 5 s an apple drops on the nearest foe for a stunning bonk. |
  | Albert Einstein | melee swing; finishers throw an atom | **E = mc²**: Energy and mass are the same thing: every 50 energy he holds adds +4% damage (up to +40% at full energy). |
  | Charles Darwin | melee swing, finches burst on hit | **Adaptation**: Survival of the fittest: each hit he takes adapts him (−8% damage taken for 6 s, up to 5 times). |
  | Leonardo da Vinci | crossbow bolts (ranged) | **Notebooks**: Painter, engineer and anatomist: every 10 s he switches study. Engineering: skills recharge faster. Anatomy: +25% damage. Art: heals 2 HP a second. |
  | Pablo Picasso | melee swing, paint bursts on hit | **Blue & Rose**: Lived through his Blue and Rose periods: every 8 s he switches. Blue: his hits briefly root foes. Rose: his hits heal him for 12% of the damage. |
  | Marie Curie | melee swing; finishers throw a glowing flask | **Radioactivity**: Discovered polonium and radium: her hits irradiate foes for 2 damage a second over 4 s, stacking 3 times. |
  | Nikola Tesla | lightning (ranged) | **Alternating Current**: Lit the world with AC: every 3rd hit arcs lightning to 2 more foes nearby for 5 damage each. |
  | Wolfgang A. Mozart | melee swing, music notes burst on hit | **Perfect Pitch**: A child prodigy with perfect timing: hits that land on the beat (watch the note over his head) deal +35% damage and give 3 energy. |
  | William Shakespeare | melee swing, ink bursts on hit | **Five Acts**: Every play has five acts: each 5 K.O.s closes an act, resetting all his cooldowns and granting 25 energy. |
  | Bruce Lee | fists and kicks | **Be Water**: Jeet Kune Do, no wasted motion: his ultimate costs only 50 energy per bar, One-Inch Step holds 3 charges, and a perfect dodge makes his next 3 hits deal +50%. |
  | Confucius | melee swing, calligraphy bursts on hit | **Learning Never Ends**: "Is it not a joy to learn?": every 8 K.O.s he learns a lesson, +3% damage and +5 max HP for the rest of the run (up to 10 lessons). |

- **13 new heroes:** Mendeleev (his flask cycles through five elements every 8 s), Edison (Sweat builds to a doubled skill), Usain Bolt (builds speed, triple-jumps), Abraham Lincoln (long reach, breaks shields twice as fast), Amelia Earhart (dashes recover faster; barrel-rolls past attacks when surrounded), Vincent van Gogh (heals with painted sunflowers and a starry night), Alan Turing (decodes monster types: they take more from him and deal less to him), Steve Jobs (25% chance to recast a skill), Bill Gates (credits turn into a barrier), Jensen Huang (+10% damage for every extra foe a hit reaches), Winston Churchill (tougher at low HP, refuses to fall once per stage), Yuan Longping (rice paddies grow while he stands still and heal him) and George Washington (every 3rd hit deals double). Each has four skills with I / II / III upgrades and an ultimate.
- **Hero kit rework:** all 22 original heroes now have their own four skills and their own ultimate, built around who they were, with a clear I / II / III upgrade on every skill. Some examples:
  - **Musk** can press a skill again within 3 s to recall it (jetpack back to the take-off point, Falcon booster returns); he triple-jumps. Ult: **Starship** launches and lands on the arena.
  - **Einstein** briefly roots nearby foes, rewinds his own position and HP, and his ult **stops time**: damage dealt in the pause lands all at once when it ends.
  - **Newton** glides with momentum, splits light through a prism, answers hits with the third law, and bowls stunned foes into each other.
  - **Bruce Lee** parries, steps in and out and triple-jumps; **Ronaldo** shoots knuckleballs and finishes with a bicycle kick; **Trump** builds a wall that blocks shots and a Tower for his ult.
  - **Greta** cannot be knocked down; **Biden** gets back up once per run; **Trump's** tariffs make foes deal 15% less, **Carney** taxes them and **Picasso** turns them into cubes, so they take 20 to 30% more damage.
- **Perfect dodge** (dash through an attack at the last moment) heals 7 to 12 HP depending on the hero.
- **Heroes screen** (and the fighter select screen): key art on the left, story, stats, passive, skills and ultimate in the middle, and the roster on the right. Hover any skill for details.
- **Five energy bars (500):** one bar fires an ultimate (Bruce Lee needs only 50, Lei Jun 80). More bars add effects, not just damage: ×2 Surge (all cooldowns reset), ×3 Domain (a field that hurts and briefly roots foes and heals allies), ×4 Overdrive (8 s of +25% damage and speed, attacks fire energy slashes), ×5 Awakening (12 s of −30% damage taken and double-speed cooldowns). In co-op, 2+ bars start a QTE combo; in PvP the ultimate spends every full bar at once. In PvP lineups the next fighter inherits all the energy of the one who was K.O.'d.
- **Monsters (sprites drawn by Codex), each with its own trick:** Litter Goblins throw cans (they stay on the street, so you can throw them back). Smog Blobs leave slowing smog puddles and split into two Smoglets. Exhaust Bots fire triple shots and vent hot exhaust when you get close. Spray Drones hover over you and drop gas bombs. Oil Brutes block frontal hits, charge down the lane and leave oil slicks. New: Sludge Shamans heal and ward other monsters (hit them mid-spell to stop it), and Fume Bombers run at you and explode, hurting monsters too, so knock them into the crowd. Every special move is telegraphed on the ground.
- **Traffic:** trucks only do 30% damage to monsters and never hurt bosses. From wave 2 there are also convoys that fill the whole street (jump over them) and falling trucks that track a player and lock on half a second before they land.
- **Elements:** every fighter and monster has one: 💧 Flow beats 🔥 Energy beats 🌿 Nature beats 💨 Smog beats ⚙ Steel beats 💧 Flow. Hitting what you beat deals ×1.3, hitting what beats you ×0.7 (monsters too). Reactions: Energy ignites oil puddles (they burn monsters and you), Flow soaks foes and washes smog puddles away, Energy on a soaked foe chains lightning to 3 more, and Nature K.O.s on Smog monsters release extra gas (and credits in a run).
- **Heroes screen:** full art on the left, a scrolling column of hero cards on the right, and four tabs in the middle: Overview (stats, element matchups), Skills (each skill with type, cooldown and its I / II / III levels), Passive and Growth.
- **Perfect dodge** heals 7 to 12 HP depending on the fighter (once a second).
- **Chinese / English:** Settings → Language switches every screen between English and Chinese (中文). The first visit follows the browser language; the choice is saved.
- **Second chance (solo run):** the first time you fall in a run, the run goes on: the stage you fell on is skipped and your credits drop to 0. Falling at a boss (x-5), or a second time, ends the run.
- **Online play that survives the background:** keep-alives run off a Worker clock (hidden tabs throttle normal timers), the relay reconnects without giving up, a player whose relay connection drops but whose direct link still works is not dropped, the host keeps a vanished guest's fighter for 60 s so a reconnect picks it up, and the tab holds a Web Lock while online so Chrome does not freeze it. Tested with the relay cut for 90 s and with a tab frozen for 2 min: play continues with the same fighters.
- **Bosses stay on screen:** a boss no longer walks into the wall when the player stands at the edge (the Plastic Jellyfish used to end up half off-screen with a tentacle out of reach).
- **Fixes:** Jensen Huang's Jacket Roll no longer makes him vanish (his position became NaN); a safety net puts any fighter or monster with a broken position back on its last good spot.
- **UI fixes:** the fighter select screen lays out text by measured size (no more clipped skills or overlapping ult), market hints no longer show through, blessing cards fit their text, the co-op market list stays above READY, locked skill slots show a padlock, and overhead name tags stack instead of overlapping.
- **Upgrades:** after each co-op wave, every player picks their own upgrade from 22 eco upgrades. Weak ones were reworked (Thorns reflects damage, Air Filters fire a clean-air blast every 20 gas, EV Fleet trucks never hit you, Compost and Photosynthesis feed energy and cooldowns). Healing is a little lower overall, and a little lower again when clearing waves solo.
- **Sound:** everything is synthesized live with the Web Audio API.

## Files
- `index.html`: the whole game, a single file drawn on canvas with no dependencies.
- `art/`: fighter key art (webp). If an image is missing, the game falls back to the canvas model.
- `ico/`: painted skill elements and monster projectiles (webp, transparent).
- `mon/`: monster sprites (webp, transparent).
- `spr/`: in-game fighter sprites (webp, transparent). If a sprite is missing, the game draws the canvas model instead.
- `fx/`: VFX textures (slash, impact, ring, bolt, flare, pillar, vortex …), tinted and blended in the game.
- `relay/`: the Cloudflare Worker + Durable Object relay used for online rooms. Clients back off when it is unreachable (1 s up to 30 s, giving up after 10 tries). Deploy it with `npx wrangler deploy` and point `RELAY_URL` in `index.html` at it.
- `vercel.json`: no-cache header for static hosting.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Disclaimer
The playable characters are respectful, heroic cartoon caricatures of public and historical figures, made for a school hackathon project. They use no photos or official logos and are not affiliated with or endorsed by the people depicted.
