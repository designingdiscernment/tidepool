# Light

Every glass surface takes its light from the hour. The four themes are four hours.

| Theme | Hours | `sun` | Lit edge | `caustic` strength | `pool-tint` |
| --- | --- | --- | --- | --- | --- |
| Morning | about 5 to 8 AM | #ffd6ce, pink-gray | left and top | 50% | violet at 16% |
| Noon | 8 AM to 4 PM | #e4faf0, white-green | top, slightly left | 60% | none |
| Golden hour | 4 to 7 PM | #ffcc8c, amber | right and top | 55% | amber at 20% |
| Night | after 7 PM | #aac6ff, moonlight | top, faint | 30% | deep blue at 52% |

## How glass uses it

1. **Lit edge:** `glass-edge` is an inner line about 1.8px thick on the sun side; tiles take `tile-edge`, the same at 45%.
2. **Wash:** `sun-wash` (the sun at 16%) fades across the panel from the sun side to nothing by 44%.
3. **Caustic:** the panel throws a drifting net of `caustic` light onto the pool, offset `caustic-offset` away from the sun, faded at its edges with an oval mask, blended with screen.
4. **No drop shadow.** The caustic is the only thing the glass casts.

## Rules

- Never pick the theme by hand in the product. The clock or the time dial sets it.
- Within a theme, the sun direction is the same for every surface on the screen.
- Night is not a dark mode of the same light: edges dim, caustics fade, and the pool turns to Night Tide.
