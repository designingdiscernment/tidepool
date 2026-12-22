# Claude Code prompt: loader, Meet the six and sea glass cards

Paste everything below the line into Claude Code, opened in the `tidepool` repo. First unzip this package into the repo root, so `handoff/loader/` sits next to `src/`.

---

Build the new opening experience and the pillar cards from the prototype in `handoff/loader/`. Read `CLAUDE.md`, then read these before you write any code:

- `handoff/loader/reference/prototype.html`: the working prototype. It's the source of truth for timing, motion, shard drawing and copy. Open it in a browser and watch it a few times first.
- `handoff/loader/design-system/personality.md` and `sea-glass.md`: two new design system sections.
- `handoff/loader/design-system/components/SeaGlassCard/`: the card's anatomy and rules.

## 0. Update the design system first

Copy the files in `handoff/loader/design-system/` into `docs/design-system/`, keeping their paths:

- `personality.md` and `sea-glass.md` are new.
- `README.md`, `tokens.json`, `tokens.css` and `components/bundle.css` replace the current files. The only changes are a new Personality paragraph, a sea glass shard line under Materials, 15 `seaglass-*` tokens and the `.tp-sg` card styles.
- `components/SeaGlassCard/` and `assets/Portraits/README.md` are new.

Then copy `docs/design-system/tokens.css` to `src/tokens.css` and append the `.tp-sg` rules to `src/bundle.css`. Add a line to the Design system part of `CLAUDE.md` pointing to Personality and Sea glass. Its short version: "A field guide you can live inside. Cozy like a farming game, grounded like a work tool. Every screen carries both: Young Serif, painted creatures and textured glass on one side, Onest, dark chips and plain verbs on the other. No score, ever."

Put the six portraits from `handoff/loader/portraits/` in `src/creatures/portraits/`. They're 600×800 transparent webp files. They're the pool's own creatures painted out of the water, so don't redraw or restyle them.

## 1. The loader

It replaces the current `.landing` fade (the "Beth's Tidepool / Inhabit" plate and its `land` animation). Build it as `src/loader.js` plus `src/loader.css`, mounted over `#app` before the pool's first frame.

**The beats.** Copy them from `FULL` in the prototype (times in ms):

- 0 to 380: the dot field fades in.
- 250 to 700: the card rises in.
- 420 to 5500: the counter runs in Doto.
- 5650: hold.
- 5650 to 6250: the card dissolves with a blur, while a ripple runs from 5650 to 6650.
- 6000 to 6900: the pool fades in.
- 6250 to 6900: the field fades out.
- Then the pool's own title, headline and nav arrive in order, ending at 7950.

**The dot field.** Waves come from the bottom: one or two big surges come in and pull back, with foam, a lace trail and wet sand. Port `drawDots`, `caustic()` and the `EV` wave events exactly. The field color comes from the hour.

**The card.** One sea glass shard in the center, about 170 to 250px wide. On it:

- the creature's portrait
- "No. 0X" and the common name
- the "Beth's Tidepool" wordmark in Syne and dark ink

The card flips through all six creatures, turning away to edge-on, swapping, and turning back. Each creature gets about 0.85 s. A single sheen crosses the shard, masked to its outline, at the edge-on moment. The shard's hue changes with each creature.

**The counter.** It never runs ahead of real loading. Keep the prototype's rule: the timeline holds at the end of the count until the pool's assets, fonts and portraits are actually in. Expose `aria-valuenow` on a `role="progressbar"`. After 1.4 s, show the hint "Tap to skip".

**Skipping.** A tap or any key jumps to the hold, then plays the dissolve. Never cut straight to the pool.

**When it plays.**

- The full loader plays on the first open of each local day. Store the date in localStorage.
- Every later open that day uses the short path: no field, no card, and the pool, title, headline and nav arrive in about 1 s (`B` in the prototype's `play()`).
- `?demo` always plays the full loader.
- Add `?loader=full|short|off` for testing.
- Under Reduce Motion, use the short path with no movement: a plain cross-fade.

**Hard rule.** The loader is an overlay. When it's gone, the pool must match `docs/reference/steady-*.png` pixel for pixel, as `CLAUDE.md` requires. Run that check at both sizes.

## 2. Sea glass shards

Make one shared module, `src/seaglass.js`, used by the loader, Meet the six and any reminder.

- Port `SHARDS` (the six outlines in a 300×400 box) and `shardSVG(i, {mirror, back})` from the prototype, layer for layer:
  - worn-edge displacement
  - body
  - mottle at 55%
  - blurred thick edge at 80%
  - top-left frost light
  - optional back wash at 34%
  - pitting grain
  - white rim at 35%
- Give each shard's filters unique ids, because several are on screen at once.
- Colors come from the tokens `--seaglass-1..4` and `--seaglass-edge-1..4`. Shard *n* uses hue *n* mod 4.
- The four themes give the four hue sets. Blend between them with the clock the same way the prototype's `glassAt()` blends its keyframes: dawn at 6:30, day at 9:30, golden at 5:30 PM, twilight at 7:30 PM, night at 9 PM.
- Use `lightAt(d)` from `src/time.js` for the time, so the time dial moves the glass too. Write the blended values to the CSS variables. Don't hard-code a second light table.
- The twilight colors are in `sea-glass.md`.
- Text on glass always uses `--seaglass-ink` or `--seaglass-ink-soft`. Chips use `--seaglass-chip` with paper text. Shards cast a soft shadow (they are objects lying on the pool), but panel glass still casts none.

## 3. Meet the six

Meet the six is a field guide of the pillars. Open it from the nav bar, and from the data menu on phones, never as a button floating over the pool. It's a full-screen sheet over a blurred, grainy copy of the pool (the prototype's `.dbg` layer and grain overlay).

- **Header:** "Meet the six" in Young Serif. Under it: "Each pillar lives as a creature in the pool. Tap a card to see why, and the reminder the app uses when that pillar needs a nudge."
- **Layout:** a 3×2 grid of SeaGlassCards. On phones it's a horizontal scroll-snap row, each card 78vw wide.
- **Front of each card:**
  - "No. 0X" in Doto, top left
  - a "Why?" chip, top right
  - the portrait
  - the name in Young Serif
  - the Latin name in Onest
  - a dark pillar chip with a dot in the creature's color
- **Back of each card:** the same shard, mirrored and washed. It shows the pillar, "Why the {creature}", the why line, a "For me:" line, and a reminder chip at the bottom.
- **Flipping:** tap flips with a 3D turn around Y. Under Reduce Motion, swap the faces without turning. Each card is a `button` with `aria-pressed` and an aria-label that says which way it turns.
- **Content:** copy all of it from the prototype's `MEET` array: names, Latin names, why, for-me lines and reminders. Don't rewrite it.
- **Footnote:** "The portraits are the creatures from the pool, lifted out of the water. Facts are general natural history."

**Reminders.** Wherever the app nudges a quiet pillar (the pillar panel's resting or dormant line, ritual prompts), it may show that creature's reminder line ("Bend, don't brace."). Use the same words as the card back. Don't add a second set.

## Don't port

- The prototype's control bar (Replay, Returning visit, Light cycle) and the "Through the day" overlay. They were for reviewing the design. The time dial already does this job in the real app.
- The prototype's own `LIGHT` table and its static pool photo. Use the real pool and `lightAt`.

## Check before you call it done

1. Load the page at 1440×900 and 390×844:
   - Full loader: take screenshots at 0.5 s, 2.7 s (mid-flip), 5.6 s and 8 s.
   - Short path: take one at 1.2 s.
   - Reduce Motion: take one at 0.5 s.
   - Check there are no console errors.
2. Run the steady-frame pixel check. It must match.
3. Open Meet the six at noon and at midnight (`?demo&at=2027-01-06T00:00`) and flip one card. Text on the night shards must be readable: 4.5:1 or better.
4. Scrub the time dial from 6 AM to 10 PM and watch the glass change hue with no jumps.
5. Commit in three steps: design system, loader, Meet the six. Each commit message should say what changed in plain words.
