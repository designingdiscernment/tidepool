# Today, the pillar view, and "Do and when"

Three prototypes, one direction: every screen says what to do next, each creature opens into one clear view, and the navigation has two doors, one for doing and one for when.

The working prototypes are in `docs/reference/today/`. Match how they behave and look. Don't paste them in: they sit on top of the live site and hide its pieces with CSS, and they read the store in ways only a prototype should.

- `today.js`, `today.css`: the Today layer and the Next card.
- `pillar.js`, `pillar.css`: the pillar view.
- `nav-lab/index.html`: open it and pick **1. Do and when**. That's the navigation. The other six patterns were explored and not chosen.
- `camera.diff`: the phone camera fix in `src/tidepool.js`.

## 1. Today (the home view)

**Changed December 28 (Beth): the day's question lives on home.** "What did you tend today?" sits first, above Next, as a field she can type or speak into straight away. It is no longer behind Check in. How it works:

- **The words follow the day and the tide (December 29, Beth).** `askFor(store, date)` in `src/ask.js` picks the question from the weekday and the hour ("Anything this early?", "How did Tuesday start?", "What has Tuesday held?", "What did you tend today?", "What did Tuesday hold?"), and changes once a trace is left. The quiet line under the field follows the tide: how full the pool is, and small days. Before 4 PM the button says "Done for now" and leaves the day's check-in open; after 4 it says "Done for today" and ends it. The question never changes while she is writing.
- **On phones the sheet fits any height (December 29).** It is as tall as its content and rests at the bottom; taller than the screen, it opens at its top and scrolls, with Done pinned. The clock, the menu and the headline step away while it is open. Windows shorter than 620px do the same on wide screens.
- **At rest:** the question and one field ("Your day, in a sentence"). When nothing else is asked of her, seven likely rows show too.
- **In use:** the other home cards fold away and the rows come up. Close, Escape or a tap on the pool folds it back to return to later; words not sent stay in the field.
- **The box is a composer.** Words on top; under them a bar that never moves, with a line of text, the mic and an arrow. The arrow or Enter leaves the line as **one trace**, her words whole. The line is never repeated under itself.
- **Who it tends.** While she writes, the rows give way to the six as switches (creature, short name, creature's name). The ones her words point at are on; any number can be. The rules are in `src/sort.js`, run on the device, and are checked by `tests/sort.html`. Chosen creatures are named on the pool.
- **A trace is not a check-in.** The box clears and waits for the next. "Done for today" ends the check-in, and home reads "Checked in for today." In a ritual, Next does that.
- **Traces today** can be opened to change who they tend, or taken back by their check.
- **Seven rows, not pills.** A plus that turns into a check; tap again to take it back. Order: rhythms not reached this week, what she has written more than once (more so on this weekday), then whoever has waited longest. At most two a pillar. The list reads up to yesterday, so it never reshuffles as she taps.
- **Fields have one active state everywhere:** the well deepens and its own rim lights, with no second ring inside it. 4px around everything in the field, 44px buttons.
- Each ritual's first step uses the same box (`src/tend.js`).

The rest of this section describes what sits under it.

Desktop: one column under the headline. Phones and portrait tablets: one bottom sheet. Top to bottom:

1. **Next.** One card, and the brightest thing on the page. It shows one action, picked in this order:
   1. Full moon (when it's due)
   2. Drop the anchor (Sunday, until the week is set)
   3. Set your anchor (any other day and hour, from before 7 AM on, until the week is set; not on a small day, and not in a brand-new pool, which has a plain button instead). It opens the Sunday flow for the current week, and says "Keep going" when she had started. Added December 29: it had faded to a small link, and was missing before 7.
   4. Check the line (Wednesday)
   5. The next step on the first unfinished priority, with **Mark done** and **Open {pillar}**
   6. "Nothing yet." before 7 AM
   7. "That's the day." when nothing is left

   The day's question is its own card above this one (see the note at the top of this section).
2. **This week.** The three priorities, numbered, with check circles. Tapping the text opens that creature.
3. **The six.** One tile per creature: its mark, its name, its state as a word and a dot (filled, half or ring), and "Tended" once tended today. Tapping a tile opens the creature. Tiles don't tend straight away, because tending happens in the pillar view, with words.

The creatures' paper tags on the pool are hidden. Hovering a tile shows that creature's tag.

## 2. The pillar view (zoomed into a creature)

It opens when a creature is tapped in the pool, from a tile, or from a priority. It replaces the current panel. Top to bottom:

1. **Header:** mark, pillar name, creature name, and a close button. Then a row of the six marks to hop between creatures without zooming out.
2. **How it's doing:** a state chip plus one plain line: "Fed today.", "Last fed yesterday.", "Resting since Monday."
3. **This week's aim,** only if this creature holds one of the week's three. Shows the rank ("The anchor this week" or "No. 2 this week"), the text, the smallest version or its status, and a check circle. Nothing shows for a creature that holds none.
4. **Tend it.** Every creature has this, anchor or not.
   - Opens "What did you do?": a text field that grows as you type or dictate, a mic, one-tap chips for that pillar's activities, then Cancel and **Tend it**.
   - Submitting saves her words as an activity for that pillar (`logFree`) and tends it. The creature revives in the pool, and the words become a trace.
   - Once tended today, the row reads "Tended today: {her last words}" with **Add an update**.
5. **Today / This week / This year** tabs. Traces are no longer their own tab; they are what she fed the pillar, shown for each time span:
   - **Today:** today's traces, newest first.
   - **This week:** seven day dots, Monday first, then the week's traces.
   - **This year:** the compass line, the pillar's linked list (moves this month, outings, stages), then the year's traces grouped by month.

   Add a proper store method for this, such as `store.traces(p, from, to)`. It should return her activities and her own lines (saved, ink, Wednesday, full moon) plus the times it came back, newest first. The prototype reads the whole export, which is only acceptable in a prototype.

**Desktop:** the week's three stay visible in a slim strip above the pillar view. The current one is highlighted, and tapping another jumps there.

**Scrolling:** each sheet is the only thing that scrolls.
- The sheet's header and tabs are sticky.
- Set `overscroll-behavior: contain` and `touch-action: pan-y` on the sheet.
- On phones the pool no longer slides with the panel's scroll (`focus.scroll`).

**Phone camera** (`camera.diff`): the camera centers the creature in the open water between the nav bar and the top of whatever is docked below (the sheet, the strip), and zooms out if it wouldn't fit. Measure that space when the layout changes, not on a timer as the prototype does.

## 3. Do and when (the navigation)

Two doors, each with one job. Both grow out of the button that opens them and fold back into it. Only one is open at a time, and Escape or a tap outside closes either.

**The + is for doing.** Bottom right on every size.
- It opens into a glass menu that holds two things only:
  - **Check in**, the main button: across all six, about a minute.
  - **Tend one**, with the six creatures. Each shows its state dot, and tapping one opens it ready to tend.
- A small orange dot on the + means today's check-in is still open.
- This is the only glass, card-style menu. Keep it that way.

**The time pill is for when.** Top left, replacing the clock button and the date line above the headline.
- At rest it shows a small sun in today's light colour, the date, and the time in **Doto**, the loader's dot-matrix font (`--font-dot`).
- Tapped, it unrolls into a slim dark strip. It is not glass, it has no scrim and no big clock, and the Doto time in the pill grows a little. The strip holds:
  - A one-line hint: "Now. Drag the sun to preview the light." or "Previewing the light".
  - **The tide line:** a line across 24 hours with the sun on it. Drag it to preview the light; it snaps gently at Morning, Noon, Golden and Night, and you can also tap those labels. The sun becomes the moon at night. This drives `clock.preview()`.
  - **Back to now**, shown only while previewing.
  - A quiet row of text buttons: **Small day**, **Still**, **Meet the six**. A small green dot marks a setting that's on.
- While the strip is open, the cards and headline fade almost away and drift down, so the pool and its light fill the screen.

**The nav bar** shrinks to the time pill and Guide. Small day, Check in, Still and Meet the six move into the two doors. Drop the anchor and the other rituals surface through the Next card.

## Rules that still apply

- The Still Water pool at rest does not change, and the steady-frame pixel check must pass.
- No scores or streaks anywhere.
- Reduced motion: menus and sheets appear in place, with no growing, sliding or drifting.
- Every gesture has a plain button: the tide line takes arrow keys and its labels are buttons; the + and the pill are real buttons with `aria-expanded`.
- Standalone first: none of this needs AI. Dictation uses the browser's speech recognition where it exists and hides the mic where it doesn't.
- Real plans, history and health data never go in the repo, demo data, logs or commit messages.

## Phones, December 28: the + leads

This replaces the phone parts of sections 1 and 3. At home the + is the one filled button and the only way in to leaving a trace. One tap opens the day's question full screen, with the likely rows in view; the keyboard waits until the field is tapped. It reads "Leave a trace" until the check-in is done, then shrinks to a plain +. Below it, the sheet holds only what is useful: the next step or ritual, this week's three, and the six marks. When nothing is left to do, no panel says so. Wide screens are unchanged.
