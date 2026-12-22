# SeaGlassCard

A frosted, imperfect sea glass shard that holds one creature as a field-guide specimen; the face for the splash, Meet the six and pillar reminders.

## Parts

| Part | Class | Type | Color |
| --- | --- | --- | --- |
| Shard | `svg.tp-sg-shard` | built by the recipe in Sea glass | `seaglass-n`, `seaglass-edge-n` |
| Portrait | `.tp-sg-art` | painted creature, lifted out of the water (Portraits group) | |
| Number | `.tp-sg-no` | Doto 13px, "No. 03" | `seaglass-ink` |
| Name | `.tp-sg-name` | Young Serif 24px | `seaglass-ink` |
| Latin name | `.tp-sg-lat` | Onest 12.5px | `seaglass-ink-soft` |
| Pillar or reminder | `.tp-sg-chip` | Onest 12.5px medium, dot in the creature color (`--c`) | paper on `seaglass-chip` |
| Back | `.tp-sg-back` | why, what it means, reminder chip | mirrored shard with white wash |

## The consumer provides

- The shard SVG for hue *n* (see the recipe), the portrait, the specimen number, the common and Latin names, the pillar.
- For a back: a title ("Why the octopus"), two short lines and the reminder ("Leave a mark.").
- Flip behavior, if any: a 3D turn around Y with one masked sheen. Under Reduce Motion, swap faces with no turn.

## Rules

- Dark ink only. Keep text 10% in from the outline.
- One creature per shard, centered in the top three quarters.
- In a row, give each card the next hue so no two neighbours match.
- The front is for looking; the back is for acting. The back always ends with the reminder chip.
