# Greta · scope review on a68d500

Status: public two-client desktop combat (5/5) and emulated interface checks completed for this revision; whole-character and integrated project gates remain open. This is not a handset, player audio, or full balance signoff.

| Slot | Verified in actual combat | Art/readability and counterplay |
| --- | --- | --- |
| Q | March and pulse timing, reach/depth boundaries, Resolve interaction; real guest and host observe effect. | Sign-first silhouette, shoe strike and ground trail; side-movement is the escape. |
| E | PvE monster flight; PvP push and stagger; front-only boundary and confirmed four-client FFA contact. | Megaphone and wide facing cue precede treatment; clear behind her. |
| R | PvE physical projectile reflected; PvP one frontal hit halved in 45 frames (2.10 → 1.05), then unchanged at 2.10; rear, expiration and fighter shots checked separately. | Folded armature with painted fabric, not a barrier-HP shield; ultimate and throw keep their distinct rules. |
| F | Actual popup hold and release on both real peers; frozen clock, one hit per foe, real dimensions and off-footprint excluded. | Local pennant, directional crowd path, combat camera kept and distant pixels unchanged; reduced motion presented. |
| Ultimate | Staged and actual release, airborne gas count and existing AQ contribution; two clients agree on cue and damage. | Separate rooftop composition, native arena impact still visible, localized live gas counter for each viewer. |

Evidence: `tools/greta-51.js --online` on the fixed image (15 native traces, 11 actual Canvas phase captures, F/U reduced motion, 9 WebAudio signal cases, 5 real host/guest skills and frontal defense); real PvP hit outcomes recorded by `tools/room-teams-live.js` and `tools/room-ffa-live.js`. `tools/roster-art-ui-audit.js URL OUTPUT greta` renders gallery/picker/compendium/HUD in desktop, compact, emulated phone landscape and emulated phone portrait; artwork and combat body appear, and across each viewport none of 20 bilingual/mode/slot name and key checks flagged. The live Chinese U regression fails on 6d96dec and passes on a68d500 without gameplay or remote-message changes. Canvas rendering is not a substitute for real handset touch or device presentation.

Recorded actual stereo-mix output from each active training cast to local clips through the game's WebAudio graph; these are technical samples, not subjective listening certification. The F recording covered presentation and release, but its fixture was not used as hit proof; the independent visual/online hit tests supply that proof. Still to verify before whole-character acceptance: subjective listening and mute setting on an output device, actual phone controls and portrait/landscape layout, representative far-edge/many-fighter gameplay, and the same final public build. Keep combat-scope verification separate from final acceptance.
