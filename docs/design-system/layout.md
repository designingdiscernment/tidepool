# Layout

The environment moves, not the menus. There are three states: home, pillar focus on wide screens, and pillar focus on phones.

## Desktop, 1440 × 900

### Home

| Zone | Position | Size | Contents |
| --- | --- | --- | --- |
| Title zone | left 56, top 44 | 620 wide | Date line (`body`), headline in two lines: `headline` + `aside` |
| Anchor card | left 56, top 226 | 460 wide | `AnchorCard` |
| Nav bar | right 28, top 22 | fits content | `NavBar` |
| Pool | full window, centered | — | Nothing floats over it |

### Pillar focus

- The pool pans so the chosen creature sits at (1010, 470) and zooms to about 1.0–1.3 over `focus-move`. The rest of the pool dims with a soft vignette from 110 to 420px around the creature.
- The `PillarPanel` takes a column at left 44, from top 334, 500 wide. It scrolls; the pool stays put.
- The anchor card folds to a one-line strip above the panel.
- Leave by the close button, Escape, or a tap on open water.

## Phone, 390 × 844

### Home

- Nav bar spans the width at top 14, insets 14, with only the clock and Small day.
- Title zone below it: date line and headline (`headline-phone` + `aside` at 23px).
- Anchor card full width minus 36 under the title.
- Pool fills the screen behind.

### Pillar focus

- The pool pans up so the chosen creature sits at (195, 196), partly off the top.
- The title zone hides. The `PillarPanel` rises from y = 340, full width minus 24, and the page scrolls down through it. This Week and Compass stack to one column.
- A pull down past the top returns to the pool.

## Rules

- Nothing floats over the pool except the nav bar. Popovers open from the nav bar and close after a choice.
- The panel never covers the chosen creature.
- Caustic light from a panel falls on the pool; leave about 60px clear on the side away from the sun so it can show.
