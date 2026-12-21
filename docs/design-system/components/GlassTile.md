# GlassTile

The second and third depths inside a glass panel: tiles group one job each, wells hold anything typed or nested.

## Depths

| Depth | Class | Fill | Edge | Radius |
| --- | --- | --- | --- | --- |
| Panel | `.tp-glass` | `glass-top` → `glass-bottom` | `glass-edge` | `radius-panel` |
| Tile | `.tp-tile` | `glass-tile` | `tile-edge` | `radius-tile` |
| Well | `.tp-well` | `glass-well` | sunken inner shadow | `radius-inset` |

## The consumer provides

- A label (`.tp-label`: sentence case, a 14px stroke icon, `ink-soft`) as the tile's first child.
- One job per tile: Today, This week, Compass, Traces, Seed.

## Rules

- Never stack more than three depths.
- Tiles sit `space-2` apart and take `space-4` padding.
- Labels are never all caps and never tracked.
