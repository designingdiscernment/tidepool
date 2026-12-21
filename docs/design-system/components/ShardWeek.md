# ShardWeek

Seven pieces of broken sea glass, one per day, that fill with the pillar's color and glow on the days it was tended.

## States per shard

- **Tended:** filled with the pillar color at 82%, a white facet, a bright edge on two sides, and a soft glow.
- **Untended:** faint outline only.
- **Today:** dashed outline in `ink` if untended; solid `ink` outline if tended.

## Geometry

Each day has its own fixed shape and tilt so the row reads as found glass, not a chart. Shapes sit in a 20 × 24 box; tilts are −7, 5, −3, 9, −10, 4 and −5 degrees, Monday to Sunday. Keep them fixed: the same day always has the same shard.

## The consumer provides

- Seven booleans and today's index, plus `--c` set to the pillar's creature color.
- An `aria-label` such as "This week: 3 of 7 days tended". This is the one place a count appears, and only for screen readers.

## Rules

- No totals, percentages or streaks next to it. A line in words underneath says what happened ("Pilates Monday. No strength yet.").
- Day letters use `micro` in `ink-faint`; today's letter is `ink`.
