# Local-only New18 review preview

Pinned rendering inputs: Thor `d255c54`, Tyson `d389a79`. Launch this preview only from a loopback binding. Use Training for offline review; linked tests are a separate machine-local harness. Do not upload, alias, or use the preview archive as a public build.

With a retained compatibility build rooted at `artifact/`, run `node tools/serve-versioned-cdn.cjs <absolute-artifact-path>` from the review checkout after setting `PORT=53967` and `SMOG_OFFLINE_REVIEW=1`. The server binds 127.0.0.1 and adds an opt-in browser policy disabling all external connections. The default URL is `http://127.0.0.1:53967/` (51 fighters); for review paste the full local URL:

```
http://127.0.0.1:53967/?newKits=private-eighteen-release&new18ArtReview=1&thorHopReview=1&thorStormReview=1&thorThrowReview=1&thorSupportReview=1&thorUltimateReview=1&thorGaitReview=1&tysonReadyReview=1&tysonEReview=1&tysonRReview=1&tysonFReview=1&tysonIReview=1&tysonBasicReview=1
```

The private roster has 69 fighters. Thor I shows reserve, charge and discharge; use Q first for the hammer-away condition. Standard walk shows grounded held/away strides. Sprint/jump-specific Thor poses, other integrated artist-only cases, final style, mobile and WAN are outside this review.

Exact retained package procedure: build with `SMOG_CDN_DEFER_FX=1` using `tools/build-cdn-hq-v3-rollout.cjs`, a clean `a3ab7c9` raw HQ checkout, and the same five exact standard snapshots listed in the New18 prior rollout. Run `tools/retain-cdn-hq-679f216-overlay.cjs` with the exact c9 deployed overlay and d422 full corpus, then `tools/verify-cdn-hq-v3-rollout.cjs`. This preserves prior cached URL bodies; never reuse an existing output directory. The preview docs/server live next to the artifact, outside its manifest.