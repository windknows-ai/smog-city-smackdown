# Ranger Ultimate silhouette continuity

Baseline 3c9a221. Isolated candidate only; not deployed.

Real native linked Chrome PvP (guest I input, one accepted cast per room) reproduced two differently angled full-size body sprites during the raised-to-planted staff transition. Native paint counts identified 33 overlapping refreshes on the host and 31 on the guest. The exact capture shows doubled face, hands, boots and staff, not merely a taste issue with the backdrop.

Keep both original poses and the existing transition phase, select a single body pose at the midpoint with normal full opacity under the cinematic's existing global fade, and interpolate height and footing at the original phase. The raised pose's tilt eases to neutral; reduced motion keeps the original no-tilt preference. The original forest, trees, scenery, timing, render layering, effects and all gameplay are unchanged.

Fresh native linked normal and reduced-motion captures show both approved poses in sequence with zero overlapping refreshes on either client. Both peers return idle; target HP matches baseline at 629.64512 host / 629.6 guest, with zero browser errors. Existing Ranger suite passes 15 native mechanical fixtures (PvE I/III, PvP I) and seven real Canvas visual states.

Local verification: ranger-silhouette-before/overlap-{0,1}.png capture the exact original ghost frame; ranger-silhouette-after-{no-preference,reduce}/ranger-ult-{0,1}-mid.png show the clean original silhouette. Per-peer pose and health logs in the respective evidence.json files.
