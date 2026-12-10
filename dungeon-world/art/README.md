# Original purification-station art

The WebP images in this directory were newly generated and curated for Smog City Smackdown. No Soul Knight imagery or third-party pixel-art assets are included.

- `floor.webp`, `floor-cool.webp`: 512 × 512 opaque painted-material panels, for repeated world-space floor fills. Keep phase fixed to the world coordinates so camera motion does not drag the pattern.
- `wall.webp`: 512 × 512 opaque painted steel cladding with a beveled highlighted top. It may be repeated horizontally along long walls.
- `gate.webp`: 512 × 512 opaque reinforced gate face. To animate opening, clip translated left/right halves; do not stretch the composition or translate the collision opening independently of the gate state.
- `crate.webp`, `kiosk.webp`, `chest.webp`, `reactor.webp`: transparent artwork with a common bottom-center ground anchor. Draw preserving each file's own aspect ratio and sort with actors/props by foot position.
- `lamp.webp`, `pipes.webp`: transparent environment decorations. Put lamp ambience behind the foreground sprite so its metal silhouette remains clear.
- `aid.webp`, `cell.webp`: transparent shop merchandise / drop sprites.
- `merchant.webp`, `goods.webp`: original maintenance merchant and separate display goods. Anchor the merchant's feet behind the booth and lower the kiosk separately for natural occlusion.
- `portal.webp`: transparent ring transporter with a genuinely transparent opening. `filtration.webp`: separate iron pressure valve and particulate filter.
- `chest-body.webp` (512 × 244) and `chest-lid.webp` (512 × 208) are paired transparent layers. Both use the same x scale. The body bottom center is its ground anchor; the rear hinge is at about (0.50, 0.085) on the body and (0.50, 0.035) on the lid. Render the opaque cavity behind the hinged top.
- `merchant-wave.webp`: alternate full-body waving pose, bottom-center ground anchor, draw at same height as idle.
- `valve.webp`, `fan.webp`: center-hub rotating machinery overlays. `debris.webp`: painted four-fragment cluster that can use independent sprite instances with distinct opacity, trajectory, and rotation.

## Purification exit motion

The optional Purification preview uses the checked-in portal chassis at a fixed
ground anchor and native aspect ratio throughout. Two clipped instances of the
existing hand-painted `fx/jensen-auth-mist.webp` provide a separately moving
aperture. Lighting activates after the existing Boss-clear event and drains
during the existing G transition. Reduced-motion mode holds the idle texture
pose. The regular Solo route retains its former portal renderer; the new
texture is not loaded there.

`node tools/solo-purification-portal-motion.cjs` uses Chromium's actual Canvas
to capture six stages and compare draw transforms. Baseline fails at activation
because the chassis stretches; candidate captures show a rigid frame and only
its aperture animating. Browser flow also verifies unopened during Boss,
reveal after clear and G to existing completion overlay. The browser smoke
uses approach/KO fixtures and does not replace the natural-run test. Screenshots
write to the directory printed by the test (overridable with `PORTAL_PROOF`).
No gameplay, loot, economy, Boss gate timing, or replacement asset changes.
