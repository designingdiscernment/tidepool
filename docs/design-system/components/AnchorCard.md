# AnchorCard

Paper card holding the one or two big things for the week; it floats on the water and changes with the week.

## States

- **Before the Sunday refresh:** invites the ritual ("Set this week's anchors"). Last week's anchors sit faintly beneath, marked done or carried over.
- **Set:** one or two anchors, each with its creature mark and a few words on where it stands ("drafted Tuesday").
- **Dropped:** a finished anchor strikes through in `paper-muted` and keeps a "Dropped Thursday" note until the next refresh.
- **Small day:** each anchor shows its smallest version.
- **In pillar focus:** folds into a slim one-line strip; the full anchor appears in its pillar's panel.

## The consumer provides

- Up to two anchors, each with a pillar, a title and a status line.
- A tap target per anchor that opens its pillar's focus.

## Rules

- Paper, not glass: `paper` → `paper-shade`, `paper-ink` text, `paper-lift` shadow, uneven corners, a half-degree tilt.
- It has a fixed place under the headline and never floats over the pool.
- Unfinished anchors are never "overdue". They return to the Sunday refresh: carry over, shrink, or let go.
