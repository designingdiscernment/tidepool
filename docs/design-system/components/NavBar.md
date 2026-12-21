# NavBar

The one floating bar, top right on desktop and full width on phones; everything that floats lives here.

## Contents, in order

1. **Clock:** day, date in Doto (`clock`), month and hour. Opens the `TimeDial` as a popover.
2. **Small day:** a toggle. Shrinks today to its smallest version and pauses fading for the day.
3. **Rituals:** opens the ritual that is in its window, or the list of rituals.
4. **Sample year:** only in the demo.

## Rules

- Glass with a lighter blur (18px) and the same `glass-edge`; no caustic, it is too small.
- Nothing else floats over the pool. Menus open from here and close after a choice.
- On phones it spans the width with `space-4` insets and keeps only the clock and Small day.
