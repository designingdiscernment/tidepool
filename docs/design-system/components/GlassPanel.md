# GlassPanel

The sea glass surface that holds a pillar's depth: tinted from the pool, lit on the side facing the sun, and throwing caustic light instead of a shadow.

## Anatomy

- `.tp-glass-wrap`: positioning wrapper. Holds the caustic layer and the panel as siblings.
- `.tp-caustic`: the bent light the panel throws onto the pool. Sits under the panel, offset `caustic-offset` away from the sun.
- `.tp-glass`: the panel. Gradient `glass-top` to `glass-bottom`, `sun-wash` from the sun side, backdrop blur `glass-blur`, edge `glass-edge`, corners `radius-panel`, padding `space-3`.

## The consumer provides

- A pool behind it. Glass only works over the scene; on a flat page it falls back to `glass-solid`.
- The theme for the hour on a parent: `data-theme="noon|morning|golden|night"`. The edge, wash and caustic all follow it.
- Content: tiles (`GlassTile`), never bare text on the clear center.

## Rules

- No drop shadow, ever. Depth comes from the lit edge and the caustic.
- One radius for the panel (`radius-panel`); nothing inside is rounder.
- Glass is for looking deeper: pillar panels, ritual invitations, the time dial, the nav bar. Commitments are paper (`AnchorCard`).
- Keep text on tiles, so it never sits directly over moving caustic light.
- Under reduced motion the caustic stops drifting and stays as a still pattern.
