# PillarSwitcher

Six creature buttons that move between pillars and, by dimming, show the health of the whole pool at a glance.

## States per button

- **Selected:** tinted with the pillar color at 22%, inner outline at 55%. `aria-current="true"`.
- **Thriving / steady:** full mark.
- **Resting:** mark at 70%.
- **Dormant:** mark at 45%. Never hidden, never red.

## The consumer provides

- The current pillar and each pillar's state. Each button needs an `aria-label` with the pillar name and its state.

## Rules

- Always all six, in pillar order: Leadership, Strong body, My voice, Quiet wealth, Connection and play, Home and harbor.
- 44px tall minimum. Arrow keys and sideways swipes move between pillars too.
- Choosing a pillar also moves the pool camera to its creature.
