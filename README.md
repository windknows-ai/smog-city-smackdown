# Smog City Smackdown

A city-sustainability beat-'em-up made for a hackathon. Pollution monsters leak CO₂, CH₄ and NO₂ when you hit them. Catch the gas before it escapes, clean up the city's air, and watch solar panels, wind turbines and trees fill the skyline.

**Play:** https://smog-city-smackdown.vercel.app

## Features
- **Menu:** Solo, Host Online, Join Online, Heroes and Settings. One player per computer.
- **Solo:** pick a fighter, a level and a difficulty on the fighter select screen.
- **Online rooms:** 4-letter room codes. The host sets the room rules, and everyone picks on their own screen. Your own fighter gets a ring and an arrow.
  - **Co-op:** choose the level (Litter Town, Rush Hour, Smokestack Row; 7 waves and bosses each) and the difficulty (Easy to Nightmare).
  - **PvP (free-for-all or 2v2):** lineup battles. BO1, BO3 or BO5 means 1, 3 or 5 fighters each. A K.O.'d fighter is replaced by the next one in the lineup. The winner stays in with the HP they have left, and whoever runs out of fighters loses. Custom round time, fighter HP, damage, start energy, hazards and trash can. There is one trash can in the arena, and a new one appears 8 s after it breaks.
- **Taunt:**
  - Co-op: monsters focus you for 5 s (75% of nearby monsters switch to you) and attack you 30% more often.
  - PvP: a 1.2 s bait. If nobody hits you, you get +12 energy. If you get hit, the taunt ends and the hit does ×1.5 damage.
- **23 fighters.** Each has a detailed story, a passive, four skills and an ultimate. Their key art was drawn with Codex; the in-game models are drawn on canvas.

  | Fighter | Title | Role | Passive | Skills |
  |---|---|---|---|---|
  | Eco Ranger | Guardian of the Parks | All-rounder | Park Patrol | Gale, Roots, Vacuum, Lance |
  | Elon Musk | The Rocket Builder | Engineer | First Principles | Orbital Drone, Electric Rush, Rocket Launch, Neural Pulse |
  | MrBeast | The Big Giver | Healer | Viral | Team Trees, Giveaway Zone, Sponsor Shield, Last to Leave |
  | Greta Thunberg | The Climate Voice | Mage | Unshakable | Solar Truth, Wind Power, Raise the Alarm, Photon Rain |
  | Mark Carney | The Central Banker | Controller | Steady Hand | Market Cyclone, Policy Cage, Carbon Price, Rate Freeze |
  | Lei Jun | The Value Founder | Engineer | Value for Money | Fast Charge, Smart Drone, Ecosystem Tower, Launch Event |
  | Lionel Messi | The Little Magician | Assassin | Low Center of Gravity | Dribble Past, Curling Free Kick, Solo Run, Golden Assist |
  | Cristiano Ronaldo | The Machine | Warrior | Peak Athlete | Header Slam, Power Sprint, Knuckleball, Bicycle Kick |
  | Jack Ma | The Merchant Teacher | Controller | Day After Tomorrow | Customer Magnet, Marketplace, Trust Shield, Flash Sale |
  | Ma Huateng | Pony, the Connector | Engineer | Network Effect | Messenger Drone, Group Chat, Server Tower, Red Packet Burst |
  | Donald Trump | The Dealmaker | Warrior | Teflon | Big Wall, Tremendous Slam, Rally, You're Fired |
  | Joe Biden | Amtrak Joe | Healer | Comeback Kid | Build Back, Bridge Builder, Amtrak Express, Comeback |
  | Isaac Newton | Master of Gravity | Controller | Third Law | Gravity Well, Universal Attraction, Falling Apple, Prism Rain |
  | Albert Einstein | The Relativist | Mage | Thought Experiment | Mass-Energy Beam, Spacetime Jump, Photon Orb, Time Dilation |
  | Charles Darwin | The Naturalist | Healer | Survival of the Fittest | Tangled Bank, Adaptation, Finch Cage, Natural Selection |
  | Leonardo Da Vinci | The Universal Genius | Engineer | Polymath | Giant Crossbow, Flying Machine, Aerial Screw, Codex Blast |
  | Pablo Picasso | The Cubist | Mage | Muse | Brush Strokes, Paint Bomb, Blue Period, Cubist Rain |
  | Marie Curie | The Radiant | Mage | Two Nobel Prizes | Radium Beam, Polonium Orb, Glow Spark, X-Ray Rain |
  | Nikola Tesla | Master of Lightning | Engineer | Alternating Current | Tesla Coil, Coil Tower, Wireless Power, Alternating Current |
  | Wolfgang A. Mozart | The Prodigy | Controller | Encore | Allegro, Requiem Chains, Serenade, Magic Flute |
  | William Shakespeare | The Bard | Controller | Wordsmith | The Tempest, Midsummer Vines, Exit, Pursued, To Be or Not |
  | Bruce Lee | The Little Dragon | Assassin | Jeet Kune Do | One-Inch Step, Flying Kick, Dragon Stomp, Be Water |
  | Confucius | The Teacher | Healer | Learning Never Ends | Benevolence, Rites Shield, Academy Grove, Golden Rule |

- **Heroes screen** (and the fighter select screen): key art on the left, story, stats, passive, skills and ultimate in the middle, and the roster on the right. Hover any skill for details.
- **Green energy meter (500):** 100 energy fires an ultimate. 200–500 energy starts a QTE combo ultimate from ×2 to ×5.
- **Upgrades:** after each co-op wave, every player picks their own upgrade from 22 eco upgrades.
- **Sound:** everything is synthesized live with the Web Audio API.

## Files
- `index.html`: the whole game, a single file drawn on canvas with no dependencies.
- `art/`: fighter key art (webp). If an image is missing, the game falls back to the canvas model.
- `relay/`: the Cloudflare Worker + Durable Object relay used for online rooms. Deploy it with `npx wrangler deploy` and point `RELAY_URL` in `index.html` at it.
- `vercel.json`: no-cache header for static hosting.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Disclaimer
The playable characters are respectful, heroic cartoon caricatures of public and historical figures, made for a school hackathon project. They use no photos or official logos and are not affiliated with or endorsed by the people depicted.
