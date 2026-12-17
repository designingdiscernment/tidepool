# Tidepool

Beth's private planner. Six ambition pillars live in a tide pool as real Northern California tide pool animals. Tend a pillar and its animal comes out. Leave it and the animal tucks away the way it really would. Nothing dies, scores you or counts streaks.

This repo is the **Still Water** prototype: you look straight down into the pool, and the screen is the water's surface. It is a single-page web prototype with no build step required.

Full brief: `docs/prd.md` (product) and `docs/visual-concepts.md` (the four visual concepts, cast, motion rules). Read both before making product or visual decisions.

## Who it's for

One user, Beth: a product design leader who plans on a MacBook and tends on an iPhone. Her word for 2027 is **Inhabit**: live in the life she's choosing, not treat it as a waiting room. It is also a portfolio piece, so the craft bar is high.

## Hard rules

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
- `src/styles.css`: all styles. Layout per device lives under `.desk` and `.phone`.
- `src/tidepool.js`: everything that moves.
  - `S`: shared state (tide, anchor, pillar states). `sync()` pushes it to the DOM.
  - `LAY`: per-layout geography: rock basins (`P`: x, y, radius, depth), creature positions, tag positions. Units are fractions of the shorter canvas side.
  - `FS`: the WebGL2 fragment shader. It draws rock height, wet/dry, water depth, caustics, ripples, refraction and Rue's reflection, and composites the 2D creature canvas as a texture so creatures sit under the water.
  - `View`: one at a time, rebuilt when the layout switches. The pool keeps its designed shape (`sx` by `sy`), fitted and centered in the window; bare rock fills the rest. `.frame` is that rectangle in CSS, and all UI is placed against it.
  - `View` methods: `step()` is simulation, `draw()` paints creatures to a 2D canvas, `render()` runs the shader.
  - Falls back to a plain 2D canvas when WebGL2 is unavailable.

Run it: `npm install && npm run dev`, or open `index.html` directly.

## What's built and what's next

Built: full-window responsive app shell, Today screen in wide and narrow layouts, opening ("Beth's Tidepool / Inhabit"), tide control, Drop anchor, all six residents tendable by gesture or tag (octopus line, sea palm pull, sea star hold, anemone brush, abalone slide, hermit crab shell swap), Rue's reflection, still-frame mode, adaptive resolution.

Open questions and next steps, roughly in order:

1. Phone tilt for the abalone (needs a permission prompt on iOS). Slide works today.
2. Raise creature drawing quality. The abalone is weakest; octopus and sea palm are furthest along.
3. Decide whether Rue's reflection stays.
4. Night Tide as the evening mode of the same pool (see `docs/visual-concepts.md`).
5. Real data: persistence, Sunday flow, Wednesday drift check, monthly full moon (see `docs/prd.md` requirements).
6. A public demo route with sample data that never touches private entries.

All planner text in the prototype is sample content.
