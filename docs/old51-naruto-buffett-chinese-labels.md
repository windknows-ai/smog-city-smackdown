# Old roster: Naruto and Buffett Chinese battle labels

Baseline 77e2c4f. Isolated only, no production or final acceptance.

Native paired Chrome PvP, Odin host and Naruto/Buffett guest: five actual Q/E/R/F/I key presses per role on the baseline each had one accepted authority cast. Native canvas text capture demonstrated that the top battle HUD leaked UZUMAKI and BUFFETT in Chinese, while the Buffett overhead tag also used BUFFETT. The actual Chinese I skill titles already localized correctly, so no skill labels were renamed.

Candidate adds the two confirmed short-name dictionary keys and resolves Buffett's overhead name before composing the tag (this prevents both a bare English surname and a mixed Chinese/English label). Naruto's existing Chinese full overhead name is unchanged. English name presentation is unchanged. No simulation, damage, routing, timings, assets or other roster entries changed.

Native linked I replay, separate rooms with both peers in Chinese as well as both peers in English: one accepted cast apiece, zero browser errors. Chinese renders the compact labels with no old English-key leakage, preserves both cast titles and localizes the Buffett overhead tag. English retains both original short names. Both peers showed caster idle at end.

Local QA evidence: nb-label-before and nb-label-final-{zh,en}, with evidence.json and both perspectives' I stage PNGs; nb-verify.cjs checks the native Canvas results.
