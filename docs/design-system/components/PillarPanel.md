# PillarPanel

The whole pillar focus panel, composed from the parts: header, switcher, Today, This week with Compass, Traces, and Seed.

## Order (always)

1. Header: creature mark, pillar name (`panel-title`), state chip, close.
2. `PillarSwitcher`.
3. `TodayAction`.
4. This week (`ShardWeek` + words + the anchor if it belongs here) beside Compass, two columns on desktop, stacked on phones.
5. `TraceList`.
6. Seed for later: one idea not started yet, with a "Plant it" button.

## The consumer provides

- One pillar's data for the previewed day. Everything else is layout.

## Rules

- Desktop: 500px wide, left column, scrolls while the pool stays put. Phone: full width minus 12px, rising from y = 340.
- The panel never covers the chosen creature. See the Layout section.
