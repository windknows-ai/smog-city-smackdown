# Local Diablo-style Solo acceptance handoff

Candidate based on exact Claude 97eb71a (native v4 navigation test), carrying 0933c15 room rules and 519ccef tracker. The verified public 736b7b2 has the same HQ v4 renderer blob but no campaign runtime, progression, biome-floor/scene assets, or game adapters. 0933c15 cannot be cherry-picked into public alone. A wholesale three-way conflicts in index.html and lobby/hub.css and imports unrelated behavior; do not use this candidate as replacement production lineage. Public files, Claude's active worktree, port 53967 and Classic default route were not changed. The campaign remains loopback-only.

## Candidate rules

- Roll 7-14 real monsters per regular/elite room. A blob spends three places on itself and its two native children. Split only fills free slots and queues the remainder, without exceeding 3 on screen. Authored elite rooms display exactly 4 elites. Preserve normal authored/chosen monster stat values, bypass accidental native extra elite RNG (and its HP/damage/affix uplift) only for managed regular/elite packs; boss and Classic paths retain native behavior.
- Coin budget is floor(1.6 x corresponding old authored monster pack gold x existing economy factors). Actual RDROP and the known elite/split counts define the authored budget. Partial credits carry across drops, planned children pay once, and non-budgeted late adds pay no gold. No zero-value coin, toast or receipt. Existing separate room-clear payout and boss loot are unchanged.
- Native med kit remains 45.5% max HP: buys 30, then 40, then 50 CR per floor; fourth blocked; overlay shows count. No added heals in this change. Underlying rule tests use deliberate test fixtures, not organic combat.
- HQ v4 room blob and 51 roster unchanged vs candidate base.

## Local playback and verification

From this isolated worktree: py -3 -m http.server 8768 --bind 127.0.0.1. Open http://127.0.0.1:8768/?interactiveLobby=1 for HQ v4. At the Solo portal press X and select Play solo dungeon. Classic Solo stays separate in the same modal. This server can be stopped/restarted independently, no changes to 53967.

Campaign contract test: node tools/solo-campaign-room-contract.cjs http://127.0.0.1:8768/ <report.json>. Verified six seeds, 15 floors, 360 regular/elite room fixtures; 3,874 bodies, max 3 alive, min/max total 7/14, 90 elite rooms x 4, 206 real children after native poof (97 cap-pressure events), 1,080 exact active/economy/order payout cases. Old-pack 24 CR example: 38/54/74 awarded in the three tested modifier arms. Both tested shop floors accepted exactly 30/40/50 and no fourth. Native hq-classic-solo-compat.cjs starts playable Classic, no dungeon runtime/equipment/boss cue, baseline damage multiplier 1. This is start/contract compatibility, not a claim that all Classic or PvP mechanics match public.

Historical N7 Wukong under Claude's 7-14-room candidate cleared 15 floors and entered the completed settlement; returning to HQ succeeded but the bot got stuck approaching the portal on a second run. Historical Tesla N6 and N8 each died at 1-1 elite; N2 crossed 1-1 and died at 1-2 fight-2. These are route/seed/bot outcomes, not evidence of a universal early progression wall. The historical bot closes to 46 X units and prioritizes Q/F/E/R identically for both fighters rather than using a Tesla-specific ranged strategy.

Release gate: carry the latest public HQ v4, Classic and PvP safely through a scoped integration, prove host separation and localhost-only navigation, then obtain human play acceptance before any public promotion. No deployment/public activation in this worktree.
