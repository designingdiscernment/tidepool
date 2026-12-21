# Tidepool

Beth's private planner. Six ambition pillars live in a tide pool as real Northern California tide pool animals. Tend a pillar and its animal comes out. Leave it and the animal tucks away the way it really would. Nothing dies, scores you or counts streaks.

This repo is the **Still Water** prototype: you look straight down into the pool, and the screen is the water's surface. It is a single-page web prototype with no build step required.

Full brief: `docs/prd.md` (product) and `docs/visual-concepts.md` (the four visual concepts, cast, motion rules). Read both before making product or visual decisions.

## Who it's for

One user, Beth: a product design leader who plans on a MacBook and tends on an iPhone. Her word for 2027 is **Inhabit**: live in the life she's choosing, not treat it as a waiting room. It is also a portfolio piece, so the craft bar is high.

## Hard rules

- **The Still Water pool is done.** Don't change its palette, rock, creatures, composition or motion at rest. Everything new is layered on top: light, camera, glass, scenes. Reference frames live in `docs/reference/`: `steady-desktop.png` (1440×900) and `steady-phone.png` (390×844) are the pool with every pillar steady, Wednesday January 6 2027 12:00. After every phase, load `?demo&still&looks=steady&at=2027-01-06T12:00` at both sizes and compare the pool canvas with them, pixel for pixel. If the steady frame changed, undo the change. (`midday-*.png` are the older frames from before care drove the looks; kept for history.)

- **No streaks, scores, points, percentages, badges or missed-day counts.** Her own records show heavy tracking makes her quit.
- **Decline is visible but gentle:** resting, closed, pale, on dry rock. Never dead, wilted, red or labeled with a count. Coming back is always faster than drifting away.
- **Nothing floats over the pool.** The title zone (top left), the nav bar (top right; across the top on phones) and the anchor card (under the title; below the pool on phones) are the fixed homes. Small day, the ritual entry, the dial and the data menu all live in or open from the nav bar. In focus the environment moves, not the menus.
- **The app does the sorting.** Beth picks activities, never pillars. Prompts name the creature and offer real choices.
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

Looks, from hidden vitality: **thriving** (full color, out, extra life), **steady** (the pool as designed), **resting** (muted, partly closed, water drawing back), **dormant** (pale, closed, still, on dry rock, whole). Shown as words only.

## Care, water and Small day

Each pillar has a hidden vitality (`store.vital(date)` in `data.js`). A day with care (a tending gesture or a logged activity) raises it at once; a day without lets it fade by half in about eight days, down to a floor. From the floor, one activity is enough to reach steady. The pool's water level is the average of what the six looks ask for, over the last four days, so it moves over days, not taps. Each creature also pulls the water near it toward its own look (`View.lvAt()`, shader `uWet`), so a revived creature gets water flowing in around it and its color back within about three seconds. No number from this model is ever shown.

**Small day** (a toggle in the nav bar) is how Beth says she has less to give: the headline becomes "Small day. Still counts.", anchors show their smallest version, and nothing fades that day. The High / Mid / Low strip is gone.

## Voice

Short, dry and kind. "Small day. Still counts." not "You've got this!" "Dropped it." not "Amazing work!"

## Design system

The look of every piece of UI comes from `docs/design-system/`: `README.md` (brand book: voice, materials, light, color, type, shapes, states, motion), `layout.md`, `light.md`, `tokens.json` / `tokens.css`, and `components/` (one note per component plus `bundle.css`). Read it before any visual change. The short version:

- **Two materials.** Paper holds commitments (the anchor card, anchors inside panels and rituals, creature labels): matte, uneven corners, a half-degree tilt, the one real drop shadow. Sea glass holds looking deeper (pillar panel, ritual card, time dial, nav bar, data menu): a sun-lit inner edge and a caustic thrown on the pool beside it, never a drop shadow. Three depths at most: panel, tile, well. Text sits on tiles or wells, never on the clear glass.
- **Type.** Young Serif for the headline's first line, pillar names and the compass. Onest for everything else (the headline's second line is light Onest). Doto for dates and clock digits only. Syne for the "Beth's Tidepool" wordmark only. No italics, no all caps, no tracked labels. Fonts are self-hosted in `src/fonts/`.
- **Light.** `data-theme` on `<html>` is `morning`, `noon`, `golden` or `night`, from `lightAt()` (so it follows the clock and the dial). The lit edge, wash and caustic direction come from the same sun direction the shader uses, so glass and pool agree; this means the morning edge is on the right and the golden one on the left, the reverse of the fixed values in `light.md`. `pool-tint` is not applied: the shader already lights the pool by the hour, and the pool does not change.
- **Color.** Text on glass is `ink`, `ink-soft`, `ink-faint` (day letters and dates only). Focus ring is `seafoam`. Each pillar owns one creature color (`--c`, set by `data-p` or `.k-<pillar>`), used for its mark, chip, shards, check and trace dots.
- **Contrast.** Measured against the brightest blurred pool pixel in each theme, with the glass at its clearest and the sun wash at full: on tiles, `ink` 10:1, `ink-soft` 6.4:1, `ink-faint` 4.9:1 at worst. To get there the app's tiles are deeper than the `glass-tile` token (an extra 50% dark layer, in `glass.css`), the panel header sits on a tile, and the nav bar is deeper with all its text in `ink`. On paper, `paper-ink` 12:1 and `paper-muted` 4.9:1.
- **Where the app departs from the design system, on purpose:** the anchor card stays below the pool on phones (under the title it would cover the hermit crab and its label); the phone nav bar also keeps the ritual button and the data button, and Still moves into the data menu there; the shard week's label says the days in words instead of a count; Seed for later lists what has not been started without a "Plant it" button (the app has no such action yet); the shard shapes were drawn here (the design system gives only their box and tilts); the time dial has no caustic.

## Code map

- `index.html`: the app is one full-window pool (`#app`). Two `<template>`s hold the wide (`t-desk`) and narrow (`t-phone`) layouts; `mount()` in `tidepool.js` swaps them as the window resizes (phone below 640px wide or when clearly portrait).
- `src/tokens.css`, `src/bundle.css`: copies of the design system's tokens and component styles. Change them in `docs/design-system/` first, then copy. `src/fonts/` and `src/creatures/` are its fonts and creature marks.
- `src/time.js`: the clock. `clock` is in `now` mode (real local time, ticks each minute) or `preview` mode (a chosen moment in 2027). Also here: `lightAt(date)` (light keyframes through the day plus season, and the light `theme` for the glass), `rituals(date)` and the other ritual-window helpers (the one place windows are worked out), `weekOf`, date wording. `?at=2027-01-31T21:00` opens on a moment.
- `src/dial.js`: the nav bar and the time dial. The nav bar (`.nav.tp-nav`, top right, in `#chrome`; across the top on phones) holds the clock (day, date and hour, digits in Doto), "Now" while previewing, Small day, the ritual entry, Still and the data button; other modules append their buttons to it. On phones Still moves into the data menu. The dial is a popover under it: it closes when the hour ring is released, on a tap outside, on Escape or Fold. `?dial` opens it on load.
- `src/anchor.js` and `src/marks.js`: the anchor card's states (`anchorHTML`) and its folded strip (`stripHTML`); each pillar's creature mark (the SVGs in `src/creatures/`).
- `src/focus.js`: pillar focus. Holds the camera move (`camAt()`: how far in, the point looked at; 0.8 s ease), how much extra creature detail to draw (`detail(k)`), the page scroll (`focus.drift`, `focus.scroll`), and the ways in, across and out (`enter`, `step`, `leave`, `tap`; Escape and left/right arrows). `View.camera()` in `tidepool.js` turns it into the pan: wide, the creature moves to a fixed point right of the panel column, (1010, 470) at 1440 by 900, with a slight push in; narrow, it moves to (195, 196) at 390 by 844 and the pool then scrolls away with the page.
- `src/panels.js`: the pillar panel (design system: PillarPanel), in `#page` (a scrolling layer between the pool and `#chrome`). While it is open the document scrolls (`html.scrolls`). One glass panel: 500 wide from top 334 on wide screens (the title scrolls with it, `--sy`, and the pool stays fixed); full width minus 24 from y = 340 on phones. The folded anchor strip sits above it. The glass (`.p-glass`), its caustic (`.tp-caustic`) and the text (`.p-body`) are siblings, so the glass can rise and the light can drift while the text holds still. In order: **header** (46px creature mark, pillar name, state chip that always shows the word, close), **pillar switcher** (six marks that dim with each pillar's look), **Today** (one action, a 44px check in the creature color that logs it, the other activities one tap away, the "how this tends the pool" line from `src/tends.js`, and the gesture as a plain button), **This week** (the shard week: seven fixed shards, filled on days with care; then what happened in words, the anchor on paper, the plan, one small next step) beside **Compass** (the 2027 sentence and what is linked to it), **Traces** (her lines as filled dots, ritual answers and "Came back" entries as open rings, five at a time), **Seed for later** (activities not started yet). Content comes from `store.panel()`. Words and dates only: no counts, and no friends by name.
- `src/data.js`: the store. One list of dated entries plus tide per day and anchor per week (format: `docs/data-format.md`). `today(date)` gives the surface (tide, pillar states from the last tend, anchor); `panel(k, date)` gives a pillar's panel as it was on that date (today's action, week, compass, history with rests, seeds, look). `walk()` is the one place vitality is worked out. Writes (`tend`, `setTide`, `setAnchor`, `drop`, `edit`, `addLine`) are dated by the clock. Private data saves to `localStorage` (`tidepool.v1`); `?demo` uses the sample year in memory; preview writes to a copy dropped on "Now". `inspect()` reads a file: a full backup, or a week plan from the weekly-reset skill (workouts, never added twice). `activities()` is the activity list (`DEFAULT_ACTIVITIES` until she edits it; one activity can feed two pillars), `log(id, date)` logs one, `vital(date)` gives each pillar's look and the water level, `small` / `setSmall` the Small day. `?looks=steady` holds every pillar at one look. `anchors(date)` gives the anchor card: a week holds one or two anchors (`weeks[monday].anchors`: text, smallest version, pillar, a dated log of where it stands, dropped date); from Sunday 9 AM the card looks at the week ahead and shows the invitation until that week is set.
- `src/sample-2027.js`: the sample year for `?demo`. Handwritten through January 6, generated after with a fixed seed. January 6 must keep matching the reference states.
- `src/datamenu.js`: "Your data", the ⋯ button beside the clock face (in the demo it reads "Sample year"): download, load a file, switch between your pool and the sample year, delete everything.
- `src/rituals.js`: the guided rituals, one question at a time in one glass card (left column; bottom sheet on phones). One nav button opens them: it reads "Check in", or names the bigger ritual while its window is open and not done ("Refresh the week", "Midweek check", "Full moon"; windows come from `rituals()` in `time.js`, done-ness from `days[date].r`). Every ritual opens with the check-in ("Did any of these happen today?": activities, most neglected pillars first, plus free text that gets a suggested creature from keyword matching, `guess()`, confirmed in one tap). Then: **Sunday refresh** reads last week's anchors back (carry over, shrink it, let go), then sets one or two anchors, each with a creature and a smallest version; **Wednesday check** asks what's going well, what's drifting (creatures listed with their look), and where the drifting one needs a reset (smallest version today, one thing for Thursday to Saturday, or let it rest); **Full moon** asks how often she felt playful, peaceful and inspired, then one sentence per creature with keep / shift / let go for its next step, then one find and next month's theme. A step is an object in the file (`view`, `act`, `leave`, `lit`); `FLOW` lists each ritual's steps. Answers save as she goes; "Finish later" keeps them. The step's creature gets a lit label and a ripple. While the card is open the whole pool steps aside and back (`View.camera()`, the `checkRect` block) so every creature stays in view. The anchor card's "Set this week's anchor" and "Add one more" open the anchor step directly (`openRitual('anchor', 'This week')`).
- `src/glass.css`: where the glass material (from `bundle.css`) is placed in the app: the lit edge drawn from the sun direction, the caustic clipped to the band outside each panel, deeper tiles for contrast, the nav bar, dial, panel, data menu and ritual card. The panel glass (`.p-glass`) is a separate layer that rises and sharpens on entry; the text fades in and never moves. Paper styles stay in `styles.css`.
- `tools/dev-server.py`: local preview server (ES modules need one). It also saves reference frames to `docs/reference/`.
- `src/styles.css`: all paper and layout styles. Layout per device lives under `.desk` and `.phone`, with the numbers from `docs/design-system/layout.md` (title zone at left 56, top 44; anchor card at top 226, 460 wide).
- `src/tidepool.js`: the pool, as an ES module. Light reaches the shader as uniforms (`uLd`, `uSun`, `uAmb`, `uSky`, `uCaust`, `uCre`, `uWater`, `uSpec`, `uShadow`, `uCM`, `uWave`, `uNight`, `uGlow`) set each frame from `lightAt(clock.date)`; at the day key they equal the old constants. `relight()` sets `data-theme` and the glass's sun direction (`--tp-cx`, `--tp-cy`, `--tp-wash-angle`) from the same light. `sync()` writes the headline date and `data-rituals` from the clock. Changes made in preview are put back on returning to now. `window.__tidepool` is a handle for tests. `?still` starts in the still frame.
  - Focus camera: `View.camera()` turns the focus state into a scale and offset (`cz`, `T`). The shader gets it as `uCam`, the creature canvas as its transform, and `qp()` inverts it for pointer input. `uFoc` drives the depth of field inside the shader: away from the pillar, fine rock detail, caustic contrast and the creature texture (via mipmaps) soften and the color dims; near it, a finer rock grain comes in. Every focus term is multiplied by the focus amount, so the surface frame is unchanged.
  - Taps and gestures: a plain tap (under 10 px and 450 ms) opens focus on the creature under it (`fhit()`, at any tide) and drops any ink point it made. Holding, brushing, sliding and dragging still tend. In focus, a quick sideways swipe moves to the next pillar and a swipe down or a tap on open water leaves. Tags open focus; the card's button does the tending. In still mode a tap on the focused creature tends it.
  - `S`: shared state (looks per pillar, water level, Small day, anchor). The tables `AO`, `FR`, `DULL`, `HW`, `PALE`, `REST` say what each look asks of each creature; the steady column equals the original design. `View.pale()` is the pale wash for resting and dormant. `sync()` pushes it to the DOM.
  - `LAY`: per-layout geography: rock basins (`P`: x, y, radius, depth), creature positions, tag positions. Units are fractions of the shorter canvas side.
  - `FS`: the WebGL2 fragment shader. It draws rock height, wet/dry, water depth, caustics, ripples, refraction and Rue's reflection, and composites the 2D creature canvas as a texture so creatures sit under the water.
  - `View`: one at a time, rebuilt when the layout switches. The pool keeps its designed shape (`sx` by `sy`), fitted and centered in the window; bare rock fills the rest. `.frame` is that rectangle in CSS, and all UI is placed against it.
  - `View` methods: `step()` is simulation, `draw()` paints creatures to a 2D canvas, `render()` runs the shader.
  - Falls back to a plain 2D canvas when WebGL2 is unavailable.

Run it: `python3 tools/dev-server.py`, then open http://127.0.0.1:5173. Opening `index.html` as a file no longer works, because the code is ES modules. There is still no build step.

## What's built and what's next

Built: the design system (December 20: type, tokens, four light themes, glass with a lit edge and caustic, rebuilt panel, nav bar and dial, layout numbers; screenshots in `docs/mockups/design-system/`), redesign phase 4 (guided rituals: check-in, Sunday refresh, Wednesday check, full moon), redesign phase 3 (pillar panels: Today, This week, Toward, History, How this tends the pool), redesign phase 2 (activities, vitality, four looks, care-driven water, Small day, check-in with immediate revival), redesign phase 1 (title zone, nav bar, dial popover, anchor card with its states, focus as a pan with scrolling panels), the tide check ritual (depth Phase 5, first scene; to be rewritten), data and the sample year (depth Phase 4: the main link is Beth's private pool, saved per device, starting empty; `?demo` is the lived-in sample 2027 for the portfolio; export, import, week-plan import, delete; anchor can be set by hand), glass pillar panels (depth Phase 3), pillar focus (depth Phase 2: tap a creature or tag, or use the keyboard, and the pool glides and zooms in with depth of field and extra creature detail; sideways to the next pillar; back out by water tap, Escape, swipe down or the button), time engine and time dial (depth Phase 1: the pool follows real time, dawn / day / golden hour / night light with season, night glow where pillars were tended, ritual windows, preview of any moment in 2027 with a sandbox), full-window responsive app shell, Today screen in wide and narrow layouts, opening ("Beth's Tidepool / Inhabit"), tide control, Drop anchor, all six residents tendable by gesture or tag (octopus line, sea palm pull, sea star hold, anemone brush, abalone slide, hermit crab shell swap), Rue's reflection, still-frame mode, adaptive resolution.

The December 18 redesign (see "Direction, December 18" in the PRD) replaces the rest of the depth plan. One phase at a time; screenshots at 1440×900 and 390×844, commit, stop for review.

- Phase 1, built: layout and nav bar.
- Phase 2, built: activities and vitality (see "Care, water and Small day"). Left for later phases: editing the activity list in the app, free text with a suggested pillar, a thriving look for the sea palm and hermit crab beyond water and color (they share the steady drawing), and a faint seam in the rock outside the frame while the pool is stepped back for the check-in.
- Phase 3, built: pillar panels. In the sample year an activity is logged wherever a creature was tended (`sampleActs` in `data.js`), with a few left as "not started yet".
- Phase 4, built: guided rituals. Not built: the dropped anchor sinking to the sand, the "after seven quiet days" prompt, per-ritual light or camera scenes (the pool keeps real time-of-day light), voice answers, and editing the activity list in the app.
- Not built for data: synced storage behind a login (the PRD's P0; this static site saves per device only), the Notion link.
- Measured 60 fps in the app's preview browser after the design system went in, at both sizes: at the surface, in focus, with the panel open while scrolling, and with a ritual open. Not yet checked on a real iPhone. Detail in focus is drawn for the octopus, sea star, anemone and abalone; the sea palm and hermit crab only get the sharper zoomed drawing. The dial is folded by default; the demo route that keeps it open comes with the sample data.

Older open questions, roughly in order:

1. Phone tilt for the abalone (needs a permission prompt on iOS). Slide works today.
2. Raise creature drawing quality. The abalone is weakest; octopus and sea palm are furthest along.
3. Decide whether Rue's reflection stays.
4. Night Tide as the evening mode of the same pool (see `docs/visual-concepts.md`).
5. Real data: persistence, Sunday flow, Wednesday drift check, monthly full moon (see `docs/prd.md` requirements).
6. A public demo route with sample data that never touches private entries.

All planner text in the prototype is sample content.
