# Beth's Tidepool

A private planner where six ambition pillars live in a tide pool. This is the **Still Water** prototype: you look straight down into a rocky pool, and the screen is the surface of the water.

![Still Water on desktop](docs/mockups/still-water-desktop.png)

## Run it

```bash
npm install
npm run dev
```

No Node? `python3 tools/dev-server.py` serves it at http://127.0.0.1:5173. It needs a server (the code is ES modules) and WebGL2 for the water, and falls back to a flat canvas without it.

## Try

- Draw a line in the water. The octopus follows and the line turns to ink.
- Pull the sea palm over and let go.
- Hold the sea star until its arms take grip.
- Brush the anemone. It curls, then reaches.
- Slide across the abalone to catch the shine.
- Drag the spare shell next to the hermit crab and let it decide.
- Change the tide. Low tide is a small day that still counts.
- Press **Still** for the reduced-motion view.
- The main link is your own pool, saved in this browser. `?demo` opens the sample 2027 used for the portfolio. The ⋯ button by the clock face downloads your data or loads a file (`docs/data-format.md`).
- Tap a creature or its tag to go into that pillar. Arrows or a sideways swipe move to the next one; Escape, a swipe down or a tap on open water comes back.
- Open the clock face by the week strip. Drag the hour ring to relight the pool, or tap a marked day to jump to its ritual. **Now** returns.
- Resize the window. It switches to the phone layout when narrow.

## Docs

- [Product requirements](docs/prd.md)
- [Visual concepts](docs/visual-concepts.md)
- [CLAUDE.md](CLAUDE.md): the working brief for building with Claude Code
