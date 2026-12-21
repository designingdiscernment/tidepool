# TodayAction

The largest thing in a pillar panel: one concrete action for today, one check, and a line that says how it tends the creature.

## Anatomy

- **Action:** `today` style, one sentence, specific enough to do ("20-minute strength session: lower body").
- **Check:** a 44px ring in the pillar color. Pressed, it fills with the color and the glyph turns `on-creature`.
- **Tends line:** the creature mark plus one sentence linking the action to the creature, in `small`, `ink-soft`.

## The consumer provides

- The action text, the pillar, the done state and its handler.
- Two tends lines: before ("It has rested since Saturday. One session today stands it back up.") and after ("Done. The sea palm is standing up again.").

## Rules

- One action per pillar per day. On a Small day it shows the smallest version.
- The tends line is required. It is how the pool's metaphor is taught, without a tutorial.
- When nothing is needed (Quiet wealth midweek) the action says so in words and the check is omitted.
