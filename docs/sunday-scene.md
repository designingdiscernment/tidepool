# Drop the anchor: the Sunday scene

The Sunday ritual is played on the pool itself. One question at a time. The camera visits each of last week's three priorities, the creature answers, Tidepool suggests next week's three, and the anchor drops into the water beside its creature.

The working prototype is in `docs/reference/sunday/` (`sunday.js`, `sunday.css`, and `prototype-changes.diff` against commit 6318577). Treat it as the behavior spec, not as code to paste: it hardcodes a sample week and talks to an AI connection that only exists inside Claude artifacts.

## One question per step (December 28)

This section wins where the rest of this file differs. It follows Beth's first real Sunday on her iPhone, where the last page would not scroll and asked for too much at once.

- **After the look back at each priority:** "What about this week?" Keep it, Change it (new words, same creature), Make it smaller, or Choose something new. Nothing is lost: last week keeps its own words.
- **This week, one step each:** how much there is to give; what kind of week it is (a roomy note); the anchor and whose it is; its smallest version; No. 2; No. 3 (left out on a light week, and either can be left out by hand); then the finished week as a list. Tapping a line opens its step and comes back to the list. The headline and "leaving out on purpose" are lines in that list.
- **"Also moved"** is still saved with the week. It is no longer shown or edited here.
- **Phones:** the question sits in the sheet, not on the pool, so it never competes with the menu button and stays put above the keyboard. The pool's headline speaks only when the sheet is away.
- **The sheet is home's sheet:** same glass, corners, type and rows. No outlines on answers, no hairline under the top row.
- **The drop:** no paper tags. A float shows its words on a small piece of glass when tapped. The last step lists the week.

## The model: anchor plus 2

- Each week has three ranked priorities. No. 1 is **the anchor**. No. 2 and No. 3 are pulled along.
- Each priority belongs to one pillar, and the three pillars are different.
- The anchor has a smallest version. No. 2 and No. 3 are a single line.
- The week also has a **headline**: how Beth would say the anchor to herself. It shows in the title zone all week. If she leaves it empty, use the anchor text plus a period.
- Check-ins are one family: **Drop the anchor** (Sunday), **Check the line** (Wednesday), **Tend** (daily). The three-taps-a-day limit is a design rule for the builders, never shown on screen.

## Flow

The stops are No. 1, No. 2, No. 3, then This week. A row of four small marks in the sheet shows where she is. Only the current one is labeled.

1. **Opener.** Headline: "Sunday." / "Time to drop the anchor." Sheet: one line ("First, a quick look back…") and Start.
2. **Look back, once per priority from last week, in rank order.** The camera zooms to that creature (camera only, no panel). Headline: the priority's text / "No. N. Did it happen?". Sheet: one line of context from the store (its last check-in or how long the creature has been dry), then Done / Partly / Not this week.
   - This is the catch-up even if she skipped the daily check-ins. If a priority was already marked done this week, preselect Done.
3. **The creature answers** (one moment, under 3 s, one lead animal moving):
   - **Done, and it was resting or dormant:** the water flows back in, with ripples and light motes rising. This is the magic moment.
   - **Done, and it was already steady or thriving:** it plays its tend gesture (`View.tapTend`) as a little dance, then settles.
   - **Partly / Not this week:** the water draws back around it (look goes to resting / dormant).
   - The headline says what happened in words: "The water's back." / "The sea palm is standing up again."
4. **Drift check, only after Partly or Not this week.** "What got in the way?" with four answers (I avoided it / The plan was too big / Something else came first / It stopped mattering) plus a free-text field. Then "What should happen to it?" with Carry it over / Shrink it (to its smallest) / Let it go.
5. **This week.** The camera pulls back. The suggestion is asked for on the last look-back tap, so it is usually ready by now. If not, show "Reading the pool." with three soft dots.
   - Headline: "Here's what I'd anchor." / "Take it, or rewrite any line." The why line sits in the sheet.
   - The sheet shows No. 1 (big, with its smallest version under it), No. 2 and No. 3, the headline field, then "Also moved this week": two or three one-liners about pillars that moved outside the three.
   - **Every line can be rewritten in place:** a growing text field that reads as plain text until touched. Tap a creature mark to move that priority to another pillar. If that pillar already holds one, the two swap.
   - "Suggest another" (only when the suggestion came from the AI) and **Drop the anchor** (main, with the anchor icon, pinned to the bottom of the sheet).
6. **The drop.** First the wave: "In comes the tide." / "Last week washes out." It covers the pool and slides back in three seconds, and every creature is left in fresh water, whatever the answers were. Then the camera zooms to the anchor's creature. The iron anchor sinks into the nearest water beside it (top-down scale from 2.3 to 1, blur and tint underwater, ripples). On dry rock it lands with a thud and one ripple instead. A glass float on a dashed line carries a paper tag (No. 1 · the anchor · creature, the text, the smallest). Small floats appear by the No. 2 and No. 3 creatures; tap to read. The creature brightens (`revive`).
7. **End.** Headline: her words / "The week has its anchor. Wednesday, check the line." Done, and a quiet Replay Sunday.

## Layout

- **Wide screens:** the title zone asks the question. The sheet sits in the panel column (`--colx`, `--coly`, `--pw`) and only holds context and answers; its own question is visually hidden but still there for screen readers. The camera puts the creature right of the column, as focus does now.
- **Phones:** the sheet is a bottom sheet (max 58dvh, less while zoomed). While zoomed, the title zone hides under the creature, so the sheet shows the question itself and a short caption appears under the nav bar.
- Working glass: soft wash, hairline, uneven corners, filled when selected. No highlight line, no glowing ring.

## Text fields and dictation

- Text fields are textareas that grow with their content (up to about six lines, then scroll). Enter finishes, Shift+Enter adds a line.
- Mic: Web Speech API (`webkitSpeechRecognition`, continuous, interim results). Final words go in as text; words still being heard show at the end; the field grows to hold all of it, and a "Listening. Tap the mic when you're done." line sits under it. Hide the mic where speech is unsupported.
- Free text goes to the suggester as written. It is told to read for meaning, so typos and dictation slips are fine. The headline is shown exactly as she wrote it.

## The suggestion

- **Standalone first.** Without AI, build the suggestion with rules from the store:
  - The anchor carries the slipped No. 1, shrunk or kept as she chose. If she let it go or it was done, pick the pillar whose creature has been dry longest and use its compass or next step.
  - No. 2 and No. 3 are the next two pillars that most need water, at most one heavy thing.
  - "Also moved" is the week's saved and wednesday lines from pillars outside the three.
  - Label it "a starting point".
- **With AI:** a Supabase Edge Function (`suggest-week`) calls the Anthropic API with the key as a function secret. It is never in the browser or the repo. The browser sends only what the prompt needs: last week's three and her answers, this week's log lines, the creatures' looks, and the last 8 Sundays from her history. The function must not log request or response bodies. The prompt and the JSON shape are in `docs/reference/sunday/sunday.js` (`prompt()`, `valid()`). Validate the answer, and fall back to the rule-based suggestion on any error or after 40 s.
  - In the demo (`?demo`), never call the function; use the rule-based suggestion.
- **Memory.** Each Sunday stores, on that week: her look-back answers, drift reasons and words, what she chose (carry / shrink / let go), the "also moved" lines she kept, and whether she took the suggestion as is or edited it. That history is what the next suggestion reads, so it gets better the more she uses it. It lives in the store and its backups like everything else.

## Hard rules that apply

- The Still Water pool at rest does not change; the steady-frame pixel check must still pass.
- No scores or streaks, anywhere, including in AI text.
- Decline stays gentle: resting, dormant, dry rock.
- Reduced motion: every moment is a designed still frame. Water, look and anchor jump to their end state, with no motes and no zoom animation.
- Every gesture has a plain button. The scene can be left at any step (Escape, or a close control) and picks up where it was until the week is dropped.
- Real plans and history never go in the repo, the demo, logs or commit messages.
