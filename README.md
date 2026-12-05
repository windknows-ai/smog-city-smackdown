# Smog City Smackdown

A city-sustainability beat-'em-up made for a hackathon. Pollution monsters leak CO₂, CH₄ and NO₂ when you hit them. Catch the gas before it escapes, clean up the city's air, and watch solar panels, wind turbines and trees fill the skyline.

**Play:** https://smog-city-smackdown.vercel.app

## Features
- **Solo:** 5 handcrafted waves.
- **Local co-op (2–4 players):** one keyboard plus gamepads.
- **Online co-op:** room codes, played through a small WebSocket relay.
- **Co-op levels:** 3 short levels you pick in the lobby (W / S). Each level is 2 waves and a boss: Litter Town (Landfill Golem), Rush Hour (an angrier Golem) and Smokestack Row (the Mega Golem). Bosses use trash rain, toxic spew, ground quakes, bulldozer charges and backup calls.
- **Danger on the street:** regular monsters lob smog bombs with a warning circle, and passing trucks hit harder the longer a level runs.
- **Four classes, each can be picked once.** These are parody characters:

  | Class | Character | Weapon | Skills |
  |---|---|---|---|
  | Warrior | Elon Musk | Electric-car hammer | Compactor Slam, Bin Shield, Scrap Charge, Recycle Crush |
  | Healer | MrBeast | Tree-planting shovel | Seed Bloom, Rain Garden, Pollen Shield, Regrowth |
  | Mage | Greta Thunberg | School-strike sign | Sunbeam, Wind Turbine, Solar Orb, Photon Rain |
  | Controller | Mark Carney | Maple-leaf staff | Cyclone, Vine Cage, Carbon Sink, Cool Mist |

- **Green energy meter (500):**
  - 100 energy fires an ultimate.
  - 200–500 energy starts a QTE combo ultimate from ×2 to ×5. Each tier has its own visual effects.
- **Upgrades:** after each wave, every player picks their own upgrade from 22 eco upgrades. The next wave starts once everyone has picked.
- **Esc menu:** shows your skills, cooldowns, energy costs and upgrades. In online games it does not pause the match for everyone else.

## Files
- `index.html`: the whole game, a single file drawn on canvas with no dependencies.
- `relay/`: the Cloudflare Worker + Durable Object relay used for online rooms. Deploy it with `npx wrangler deploy` and point `RELAY_URL` in `index.html` at it.
- `vercel.json`: no-cache header for static hosting.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Disclaimer
The playable characters are cartoon parodies of public figures, made for a school project. They are drawn from scratch, use no photos or official logos, and are not affiliated with or endorsed by the people depicted.
