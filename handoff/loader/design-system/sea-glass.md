# Sea glass

Real beach glass is frosted, mottled and pitted, darker at its thick edges, and never quite one color. Tidepool's glass copies that, not polished panes. Two kinds of glass live in the system:

- **Panel glass** (`glass-top`, `glass-bottom`, `glass-tile`, `glass-well`): the dark, see-through glass over the pool. Light text. See Materials and Light.
- **Sea glass shards** (`seaglass-*`): opaque, frosted pieces that hold a creature, a name and a reminder. Dark text. Splash, loader, Meet the six, reminders.

## Colors follow the hour

Each theme has four shard hues, a body and an edge each: `seaglass-1` to `seaglass-4` and `seaglass-edge-1` to `seaglass-edge-4`. Shard *n* uses hue *n* mod 4, so neighbours differ.

| Theme | Feeling | Hues |
| --- | --- | --- |
| Noon | Found on a bright beach | aqua, seafoam, pale blue, pale green |
| Morning | Wet glass at sunrise | rose, lavender, mist teal, peach |
| Golden hour | Old amber and olive glass | honey, cream, sage, caramel |
| Night | Glass under moonlight | blue-silver, slate, moon teal, periwinkle |

Between themes the app blends each hue in time with the clock. Twilight (about 7:30 PM) is a blend stop with its own violet set: bodies `#c6bce6` `#b2beea` `#d8bed8` `#b6d0d8`, edges `#6c5ea8` `#5266b0` `#926294` `#588096`.

## The recipe

Build a shard in this order, inside its outline:

1. **Outline:** a rounded, slightly uneven polygon (six fixed outlines, 3:4), roughened with a low-frequency displacement (noise about .02, scale about 9) so edges look worn, not cut.
2. **Body:** the hue's `seaglass-n`.
3. **Mottle:** large soft noise patches of `seaglass-edge-n` at 55%.
4. **Thick edge:** a 30px stroke of `seaglass-edge-n`, blurred about 7px, at 80%. Glass is thickest and darkest at the rim.
5. **Frost light:** a soft white radial glow from the top left at 42%.
6. **Pitting:** fine white grain (noise about .95) at 55%.
7. **Rim:** a hairline white edge at 35%.

The back of a card is the same shard, mirrored, with a white wash at 34% so text reads.

## Rules

- Text on shards uses `seaglass-ink` or `seaglass-ink-soft`, never light ink. Keep it at least 10% in from the outline, where the edge darkens.
- Actions on shards are `seaglass-chip` pills with paper text.
- Shards cast a soft shadow on the pool (they are objects lying on it). Panel glass still casts none.
- Never use a clean linear gradient, a glossy streak or a sharp specular highlight on a shard.
- One sheen sweep is allowed when a card flips, masked to the outline. It stops under Reduce Motion.
