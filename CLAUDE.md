# Tidepool

Beth's private planner. Six ambition pillars live in a tide pool as real Northern California tide pool animals. Tend a pillar and its animal comes out. Leave it and the animal tucks away the way it really would. Nothing dies, scores you or counts streaks.

This repo is the **Still Water** prototype: you look straight down into the pool, and the screen is the water's surface. It is a single-page web prototype with no build step required.

Full brief: `docs/prd.md` (product) and `docs/visual-concepts.md` (the four visual concepts, cast, motion rules). Read both before making product or visual decisions.

## Who it's for

One user, Beth: a product design leader who plans on a MacBook and tends on an iPhone. Her word for 2027 is **Inhabit**: live in the life she's choosing, not treat it as a waiting room. It is also a portfolio piece, so the craft bar is high.

## Hard rules

- **The Still Water pool is done.** Don't change its palette, rock, creatures, composition or motion at rest. Everything new is layered on top: light, camera, glass, scenes. Reference frames live in `docs/reference/` (midday, mid tide, Wednesday January 6 2027 12:00, desktop 1440×900 and phone 390×844). After every phase, load `?still&at=2027-01-06T12:00` at both sizes and compare the pool canvas with them. If the midday frame changed, undo the change.

- **No streaks, scores, points, percentages, badges or missed-day counts.** Her own records show heavy tracking makes her quit.
- **Neglect is never sad.** No wilting, frowns or red. Tucked-away animals look cozy and hidden.
- **Not cute, not flat.** Real animals, real behavior, one light source. If a creature could pass for a sticker or emoji, it fails.
- **Play must do a job.** Creatures show which pillars got attention. The waterline sets how much to plan. Cut decoration with no job.
- **Text holds still.** Words sit on rock or paper, never on moving light. A touch may ripple paper for under half a second.
- **Three motion layers:** constant drift you barely notice; touch response within 0.1 s; one longer moment per ritual, 3 s max. One lead animal moves at a time.
- **The octopus is curious, never startled.** One or two arms reach toward a touch first while the body stays put, then the body flows after them slowly. Arm tips drift and probe on their own, curled when guarded and uncurled when reaching. No darting, no all-arms-at-once.
- **Reduced motion is designed:** a composed still frame, not a broken animation.
- **Every gesture has a plain button that does the same job.** Every creature state has a text label.
- **Standalone.** Tidepool owns its data. The weekly-reset Claude skill may hand it a week's plan in one documented file format, but the app must work fully with no AI and no import.

## The six pillars and their residents

| Pillar | Resident | Tending gesture |
| --- | --- | --- |
| Leadership | Ochre sea star (the original keystone species) | Press and hold; arms take grip |
| Strong body | Sea palm (bends under waves, springs back) | Pull it over and let go |
| My voice | Red octopus | Draw a line; it follows and the line turns to ink |
| Quiet wealth | Red abalone (crusted outside, pearl inside) | Tilt or slide to catch the shine |
| Connection and play | Giant green anemone and its clownfish (better together; Beth's call, the one resident not from Northern California) | Brush the tentacles; the clownfish comes out |
| Home and harbor | Hermit crab | Set a shell nearby |

States: **out** (tended today), **settled** (this week), **tucked away** (longer than a week).

## Tide control

Low, mid, high sets how much day Beth has. Low tide: the water drains to the octopus's den, everything except the anchor's smallest version disappears, and it still counts as a full day. High tide offers one optional stretch.

## Voice

Short, dry and kind. "Small day. Still counts." not "You've got this!" "Dropped it." not "Amazing work!"

## Visual tokens (from bethdoes.design)

Parchment `#FAF6EC`, card `#FFFDF7`, ink `#23261F`, olive `#5C6B2F`. Fonts: Hanken Grotesk (sans), Newsreader (serif, italic for asides), Doto (dot-matrix numerals, dates only). Headlines: bold sans line, then an italic serif line.

## Code map

- `index.html`: the app is one full-window pool (`#app`). Two `<template>`s hold the wide (`t-desk`) and narrow (`t-phone`) layouts; `mount()` in `tidepool.js` swaps them as the window resizes (phone below 640px wide or when clearly portrait).
- `src/time.js`: the clock. `clock` is in `now` mode (real local time, ticks each minute) or `preview` mode (a chosen moment in 2027). Also here: `lightAt(date)` (light keyframes through the day plus season), `rituals(date)` and the other ritual-window helpers (the one place windows are worked out), `weekOf`, date wording. `?at=2027-01-31T21:00` opens on a moment.
- `src/dial.js`: the glass time dial, its folded clock face and the preview banner. Built into `#chrome`, which sits over the pool and survives layout switches. `?dial` opens it on load.
- `src/focus.js`: pillar focus. Holds the camera move (`camAt()`: how far in, the point looked at, the zoom; 0.8 s ease, zoom per pillar in `ZOOM`), how much extra creature detail to draw (`detail(k)`), the scroll drift (`focus.drift`), and the ways in, across and out (`enter`, `step`, `leave`, `tap`; Escape and left/right arrows).
- `src/panels.js`: the glass pillar panel, in PRD order (name and state, 2027 compass, this week, traces newest first, one small next step, linked items), plus the Tend and Back buttons. Desktop: right side. Phone: bottom sheet resting at half height; pull up for full height, pull down to go back. The compass and next step can be changed in place. `SAMPLE` holds the sample content until Phase 4 moves it to `data.js` with saving. Words and dates only: no counts, and no friends by name.
- `src/glass.css`: the glass material and everything made of it. The panel glass (`.p-glass`) is a separate layer that rises and sharpens on entry; the text fades in and never moves. Panel tint `rgba(11,19,19,.8)` keeps 7.5:1 for body text and 4.65:1 for quiet text over a white caustic. Paper styles stay in `styles.css`.
- `tools/dev-server.py`: local preview server (ES modules need one). It also saves reference frames to `docs/reference/`.
- `src/styles.css`: all paper and layout styles. Layout per device lives under `.desk` and `.phone`.
- `src/tidepool.js`: the pool, as an ES module. Light reaches the shader as uniforms (`uLd`, `uSun`, `uAmb`, `uSky`, `uCaust`, `uCre`, `uWater`, `uSpec`, `uShadow`, `uCM`, `uWave`, `uNight`, `uGlow`) set each frame from `lightAt(clock.date)`; at the day key they equal the old constants. `sync()` writes the headline date, week strip and `data-rituals` from the clock. Changes made in preview are put back on returning to now. `window.__tidepool` is a handle for tests. `?still` starts in the still frame.
  - Focus camera: `View.camera()` turns the focus state into a scale and offset (`cz`, `T`). The shader gets it as `uCam`, the creature canvas as its transform, and `qp()` inverts it for pointer input. `uFoc` drives the depth of field inside the shader: away from the pillar, fine rock detail, caustic contrast and the creature texture (via mipmaps) soften and the color dims; near it, a finer rock grain comes in. Every focus term is multiplied by the focus amount, so the surface frame is unchanged.
  - Taps and gestures: a plain tap (under 10 px and 450 ms) opens focus on the creature under it (`fhit()`, at any tide) and drops any ink point it made. Holding, brushing, sliding and dragging still tend. In focus, a quick sideways swipe moves to the next pillar and a swipe down or a tap on open water leaves. Tags open focus; the card's button does the tending. In still mode a tap on the focused creature tends it.
  - `S`: shared state (tide, anchor, pillar states). `sync()` pushes it to the DOM.
  - `LAY`: per-layout geography: rock basins (`P`: x, y, radius, depth), creature positions, tag positions. Units are fractions of the shorter canvas side.
  - `FS`: the WebGL2 fragment shader. It draws rock height, wet/dry, water depth, caustics, ripples, refraction and Rue's reflection, and composites the 2D creature canvas as a texture so creatures sit under the water.
  - `View`: one at a time, rebuilt when the layout switches. The pool keeps its designed shape (`sx` by `sy`), fitted and centered in the window; bare rock fills the rest. `.frame` is that rectangle in CSS, and all UI is placed against it.
  - `View` methods: `step()` is simulation, `draw()` paints creatures to a 2D canvas, `render()` runs the shader.
  - Falls back to a plain 2D canvas when WebGL2 is unavailable.

Run it: `python3 tools/dev-server.py`, then open http://127.0.0.1:5173. Opening `index.html` as a file no longer works, because the code is ES modules. There is still no build step.

## What's built and what's next

Built: glass pillar panels (depth Phase 3), pillar focus (depth Phase 2: tap a creature or tag, or use the keyboard, and the pool glides and zooms in with depth of field and extra creature detail; sideways to the next pillar; back out by water tap, Escape, swipe down or the button), time engine and time dial (depth Phase 1: the pool follows real time, dawn / day / golden hour / night light with season, night glow where pillars were tended, ritual windows, preview of any moment in 2027 with a sandbox), full-window responsive app shell, Today screen in wide and narrow layouts, opening ("Beth's Tidepool / Inhabit"), tide control, Drop anchor, all six residents tendable by gesture or tag (octopus line, sea palm pull, sea star hold, anemone brush, abalone slide, hermit crab shell swap), Rue's reflection, still-frame mode, adaptive resolution.

Depth is being added in phases (see the PRD: "Depth: pillar focus", "Time: real and simulated", "How each ritual looks"). One phase at a time; new work goes in its own files (`src/focus.js`, `src/panels.js`, `src/data.js`, `src/rituals.js`).

- Phase 4, next: sample 2027 and saved data (`src/data.js`): a full year of example entries, localStorage, JSON export and import; panels read from it and edits persist. Preview never touches real entries. Phase 5: ritual scenes, one at a time. Phase 6: polish.
- Measured 60 fps in the app's preview browser, at the surface, in focus, and with the panel open while scrolling. Not yet checked on a real iPhone. Detail in focus is drawn for the octopus, sea star, anemone and abalone; the sea palm and hermit crab only get the sharper zoomed drawing. The dial is folded by default; the demo route that keeps it open comes with the sample data.

Older open questions, roughly in order:

1. Phone tilt for the abalone (needs a permission prompt on iOS). Slide works today.
2. Raise creature drawing quality. The abalone is weakest; octopus and sea palm are furthest along.
3. Decide whether Rue's reflection stays.
4. Night Tide as the evening mode of the same pool (see `docs/visual-concepts.md`).
5. Real data: persistence, Sunday flow, Wednesday drift check, monthly full moon (see `docs/prd.md` requirements).
6. A public demo route with sample data that never touches private entries.

All planner text in the prototype is sample content.
