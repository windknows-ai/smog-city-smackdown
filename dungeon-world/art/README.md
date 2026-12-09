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
