# Zhu Yuanzhang Wave 8 evidence

Parent exact b36c3765e251297fd3ed6f7c69a2ca18f29f11a5, candidate/wave8-yuanzhang-17. Local only.

## Role changes
- Rally Banner no longer replaces an equal-strength, longer-lived shield. In Solo, starting 11 HP/400f previously fell to 11 HP/138f after a native recast; now 11 HP/382f at the same 18-tick sample. In PvP, native 7 HP/400f retained 382f. Stronger shields unchanged and equal shorter wards still refresh to 138f. Mirrored and solo support retained, and a 2v2-mode recipient fixture verified own/ally healing and preserving the ally's actual longer ward at 325f.
- Added three genuine transparent basic contact poses based on actual approved court-robes sprite reference (short palm, high check, low heavy). Native old forward palm retains L3. Existing idle/cast/other body shapes retained. Role art prewarm and contact selection are local; no combat data changes.
- The primary Supply Signal impact flame is now the authored alpha painted flare anchored to the exact prior native damage frame/window. Existing painted flag, functional range rim and charge gauge remain. No change to damage throughput, geometry, F, I, or stage.

## Gate evidence
1. Native no-ally Solo/PvP Q delayed signal, E independent healing, R own shield, F sustained local support and two attack cycles, I three camp pulses. Separate real health/resource/log checks rather than registration.
2. Actual localhost peer connection via WS relay + WebRTC and physical guest Q/E/R/F/I. Shared F/I cue ID and frozen authoritative frame, restored combat and mirrored HP/ward; both painted correct authored action cells. Separate native I checks target acquired through opening pulse and released immediately at first impact, and remaining pulses miss if defender leaves the field. Linked run before last visual-only Q/ground art; final native art separately observed.
3. Original camp pavilion, supply cart, chests, banners and role silhouette; no procedural substitute for main Q fire or ground actor. Functional boundaries remain dashed, subordinate cues remain.
4. Same 122px render-scale/alpha threshold 128, Zhu idle 78.05x117.45 with 2.27px anchor pad (within sample Old roster 69.77–97.75 x117.45–122.00). Three role contacts 73.93x116.89, 89.03x121.84, 106.86x106.86; all ~1.06px pad, transparent outside contours. Grounded stance naturally differs, no manual stretching.
5. Physical native edge sweeps PvP/Solo Q depth42 contact/43 miss, F58/59, I76/77. Position leaves field after I first impact and damage stops. No exhaustive all-tier tracking/vertical matrix.
6. Native J→J→J, tap/charge K in both modes with actual Canvas paths; old palm J3 distinct, no extra projectile and native damage rules untouched.
7. Physical same-input four clean basics route every-fourth Provisioner to self when alone. PvP 1.625/1.625/1.625/6.625; Solo 1.3/1.3/1.3/9.3; unique zy-tally audio proc and native sigK exactly1→4. Team recipient support preserved; no passive tuning.
8. Native light chain and both K versions verified; healing, ward refill with existing shield and positional camp interaction are active self utility. No unrelated redesign.
9. Rank-I exact native CD/energy/HP and Solo ranks II/III actual Q/E/R/F sampled. Q first blast frame32; rankIII ordinary knockdown unchanged. E self heal 3.64 PvP/9.1 Solo rankI; rankII/III 11.7 sampled. R rank I 7 PvP/11 Solo and Solo II/III 14/17. F hits frames50/123; I75/131/187. Higher tier native I QTE not rerun.
10. Rendered exact authored warmup/release body cells for all slots, painted props and Q impact, state/positions/timestamps in actual traces, distinct action still intact.
11. Real strict depth agreement Q/F/I, protection semantics split between healing larger rim and damage footprint. Full moving all-dimensional grid not run.
12. Independent two-peer role scenes and existing mirrored field/Canvas; no subjective four-human crowded 2v2 signoff.
13. Role value as self-sustaining supply captain combining delayed objective pressure and real healing/shield energy funding. Human matched roles not evaluated.
14. Recorded per-slot physical routing: fuse/flare, basket, quilt, crate/cart, gong/wheel with passive tally and associated authored effect. Human acoustic verification not attempted.
15. Real human/native devices not tested.
16. No role-specific timed dedicated CC. Rank-III Supply Signal knockdown and shared I opening pose lock are not counted toward 90; stage untouched.
17. All five verified without teammates both modes. E and R explicitly self-target, F/I stationary field helps caster and damages foes, Q direct.

## Reproduction
From candidate root `py -m http.server 53928 --bind 127.0.0.1`. Relay `$env:PORT=53929; node tools/cdn-local-relay.cjs`. NODE_PATH for puppeteer-core and ws.
- `node tools/yuanzhang-wave8-native.cjs http://127.0.0.1:53928/ native.json`
- `node tools/yuanzhang-wave8-linked.cjs http://127.0.0.1:53928/ http://127.0.0.1:53929 linked.json`
