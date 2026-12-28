# Tidepool UX patterns

The patterns that turn the data system (`docs/data-system.md`) into a planner Beth keeps using. They're built from the design system's parts (`docs/design-system/`): glass for looking deeper, paper for commitments, and words in place of numbers.

Every pattern answers the same pattern in Beth: she keeps promises the calendar makes for her, takes on too much when planning, and stays away when coming back feels like a debt. So each one keeps the next step small, refuses overplanning politely, and makes returning cheap.

A daily tap is evidence, not homework. Most pillars have no daily touch, and a day with no tap is a normal day.

## Where each moment lives

Daily check-ins show only today. History, forecasts and decisions wait for the rituals.

| What shows | Check-in (daily) | Wednesday check | Sunday refresh | Full moon | Tide turn (quarterly) |
| --- | --- | --- | --- | --- | --- |
| Today stack | Yes | Yes | No | No | No |
| Creatures and state words | Yes | Yes | Yes | Yes | Yes |
| Anchor card (one main anchor) | One line | Can shrink | Set or replaced | No | No |
| Shard week | In a panel | Yes | Last week's, then cleared | No | No |
| Forecast lines | No | One, for the most drifting pillar | Heavy days only | No | All |
| Shoreline | No | No | No | This month | The whole year |
| Swing and marker | In a panel | No | No | No | Yes, and decided |
| Prompt spaces | Energy, plus one optional line | Three: moving, drifting, one change | Anchor, focus pillars, leave-out, and each focus pillar's weekly prompt | Three per pillar | Keep, re-scope or rest, per pillar |

A pillar panel is the one way to look deeper on an ordinary day. Opening it is Beth's choice, never a prompt, and it never asks a question.

---

## 1. Today stack

**Job:** Show today's plan as at most three things, each one tap from done.

**Anatomy:** One paper strip under the anchor card on wide screens, at the top of the check-in on phones. Up to three rows, each with:
- The creature mark (16px)
- The action's words (`today` style, Onest 560)
- A 44px check in the creature color

**States:**
- **Planned.** The action's words. A booked item (`fixed`) gets a small "booked" label in `paper-muted`.
- **Small.** On a low tide or a Small day, the row shows the smallest version, with the full one beneath it in `paper-muted`.
- **Done.** The check fills. The row keeps its place and dims to `paper-muted`. The creature revives at once (the existing revive).
- **Empty.** No plan for today: "Nothing planned. Anything you do still counts." plus the usual check-in.

**Rules:**
- Never more than three rows. There's no fourth row, even for logged extras. Extras go through the check-in and show in the creature, not the stack.
- No "1 of 3". Done rows dim; that's the only progress signal.
- At midnight, unfinished rows leave. They aren't carried to tomorrow.

## 2. Smallest version swap

**Job:** Make a low-energy day still count without replanning.

**Trigger:** Low tide, or Small day in the nav bar.

**Behavior:** Every row in the Today stack and every anchor shows `s` in place of `t`, in one 0.4s crossfade. Text holds still: the words swap, nothing slides.

**Words:** The headline's second line: "Small day. Still counts."

**Rules:** Doing the smallest version is the same as doing the action. Vitality and the shards can't tell the difference, and neither does anything Beth can see.

## 3. Placement guard

**Job:** Stop the plan from growing past what a day holds.

**Where:** In-app Sunday refresh, and the import preview.

**Behavior:** Dragging or adding a fourth action to a day doesn't place it. The day's three rows shake once, gently (under 0.3s, none with reduced motion). A paper slip opens under the day with:
- "Pick three. The rest can float."
- Buttons: "Swap one out", "Put it on [the next day with room]", "Save as a seed"

A second anchor gets the same treatment: "One main anchor a week. Should this replace it, or become a planned action?"

**Rules:** The guard can't be turned off. It never says "too much" or "overcommitted".

## 4. Carry, shrink or let go

**Job:** Close out last week's anchor without guilt or backlog.

**Where:** First step of the Sunday refresh, only if last week's anchor wasn't dropped.

**Anatomy:** The unfinished anchor on paper, with its log line beneath ("Drafted Tuesday"). Three buttons:
- **Carry**: same words, into this week.
- **Shrink**: Beth writes its smaller version.
- **Let go**: into History as "Let go on January 10". No strike-through, no red.

**Rules:**
- On its second carry, "Carry" is gone. The words: "This one has come along twice. Shrink it or let it go."
- Writes a `carry` entry either way.
- Letting go gets one dry line back: "Let go. The pool doesn't mind."

## 5. Import preview

**Job:** Show what a file will change before it changes anything.

**Where:** The data menu, under "Manage my data", after "Restore from a file". A glass card in the left column, or a bottom sheet on phones.

**Anatomy by file:**
- **Week plan:** the week's dates, a row per day with its actions as creature marks and words, the anchor on paper, the focus pillars, and what's left out.
- **Year-start:** each pillar's compass, swing and Q1 marker.
- **Backup:** the date range it covers, and whether to merge or replace.

**Problems shown inline, each with its fix:**
- "Thursday has four. Which three?"
- "This one isn't an activity yet. It sounds like My voice." (confirm or pick)
- "This replaces the plan you already have for this week."

**Buttons:** "Load it" (primary) and "Not now".

**Rules:** Nothing is written until "Load it". A failed file gets one plain line ("This isn't a Tidepool file") and nothing else.

## 6. Return screen

**Job:** Make coming back after a gap cost one tap.

**Trigger:** Opening the app after seven or more days with no check-in.

**Anatomy:** The pool at its current water, with creatures where they really are. One glass card:
- "Let's keep it real. What slipped?"
- One optional line to type. Skipping is fine.
- Below it: today's stack, at the smallest version of each pillar's next plan.
- One button: "Start from here."

**Rules:**
- No list of missed days, no "you were away 9 days" and no backlog.
- The card shows once per gap.
- Writes a `return` entry. Whatever she typed becomes a trace in History, never a headline.
- If a Sunday was missed, the anchor card offers the refresh straight away. Otherwise the stack runs the current week.

## 7. Forecast line

**Job:** Turn a likely drift into one sentence with one lever.

**Anatomy:** A single line in `small` style, `ink-soft`, inside a glass tile. The creature mark sits at the start. The lever is a text button at the end:
- "The sea palm rests by Saturday unless Thursday's session happens."
- Lever button: "Make it twenty minutes"

**Where:**
- The pillar panel, under How this tends the pool
- The Wednesday check (one line only)
- The refresh (heavy days only)
- The tide turn (all lines)

**Rules:**
- Present tense, a named day, a named action. No odds, no "likely", no numbers.
- One lever per line. The lever only changes this week's plan (shrink, move, or add the smallest version). It never adds a new commitment.
- A pillar in a season gets no forecast.

## 8. Season mark

**Job:** Let a pillar rest on purpose so it doesn't read as neglect.

**Where:** Set at the tide turn, or loaded from the year-start file. The settings for it live in the pillar panel under Toward.

**Look:**
- The creature sleeps in its resting look without the pale wash. A small sea glass pebble sits beside it.
- The state chip reads "Resting on purpose", with an empty ring.
- Its shoreline shards are frosted, not clear.

**Words:** "Resting on purpose through July: the move."

**Rules:**
- A season has dates and a reason in a few words.
- It ends on its own. On the last day, the Wednesday check asks once: "July's done. Wake the octopus?"

## 9. Shoreline

**Job:** Show a year's shape at a glance, without numbers.

**Anatomy:**
- A strip of sea glass along the pool's lower edge: six rows (one per pillar, pillar order) and up to 52 shards (one per week, Monday to Sunday).
- Each shard's fill follows the week's best look: bright creature color for thriving, 60% for steady, 30% for resting, clear for dormant, frosted for a season.
- Quarter boundaries are a hairline. The current week has an `ink` outline.

**Interaction:** Touch or hover a shard for one line: "Week of March 8: the sea palm rested. Pilates held." Touch a quarter to open its notes.

**Where:**
- The full moon (that month's weeks, glowing)
- The tide turn (the whole year)
- The data menu, as "The year so far"

It's never on the home screen.

**Rules:** No totals and no legend with counts. The key names the four looks in words.

## 10. Tide turn

**Job:** Once a quarter, check each big swing against its marker and decide what happens next.

**When:** The first Sunday of each quarter (January 3, April 4, July 4, October 3 in 2027). The nav bar's ritual button reads "Tide turn" that weekend. It replaces that Sunday's refresh and includes it.

**Steps,** one per glass card, as the other rituals do:
1. **The quarter.** The shoreline for the quarter just ended. No question.
2. **Each pillar, in pillar order.** The swing, this quarter's marker, and the `pace()` sentence. Beth picks one of four: Kept, Met, Re-scope (rewrite the next marker), or Rest it on purpose (set a season). Then one optional line for the quarter note.
3. **Seasons ahead.** Planned seasons for the next quarter, to confirm or change.
4. **The week.** The usual Sunday refresh.

**Light:** Golden hour, whatever the clock says, for the length of the ritual.

**Rules:**
- About 45 minutes, and pausable. Each pillar's answer saves as it goes.
- No pillar can be "failed". "Won't land" leads straight into Re-scope or Rest.

## 11. Swing tile

**Job:** Keep the big swing in sight inside its pillar, without making it a daily question.

**Where:** The pillar panel's Toward tile, under the compass.

**Anatomy:**
- The compass (Young Serif, `compass`)
- Then, in `small` and `ink-soft`: the swing, the weekly enough, and this quarter's marker with its status word ("Q2: a scouting visit and a lease. Kept.")

**Rules:** Read-only on ordinary days. Edits happen at the tide turn. A pencil button opens that pillar's tide turn step early, if Beth really wants it.

## 12. Save line

**Job:** Say plainly where an answer or a tap is saved, without a spinner.

**Where:** Under every prompt space, and the first line of the data menu.

**Words, one at a time:**
- "Saved" (on this device and in the pool)
- "Saved on this phone" (or "this laptop") while writes wait to sync
- "Couldn't reach the pool. Saved here, will try again." after three failed tries
- In the data menu: "Last synced 7:02 PM" and, if the database is asleep, "The pool's backend is asleep. Everything is saved here."

**Rules:**
- No spinning icons, and no red.
- The line changes at most once a second, so typing doesn't make it flicker.
- Never blocks typing, Next or closing.

## 13. Prompt space

**Job:** Ask one question and take the answer in whatever form is easiest right now: a chip, typing or speech.

**Anatomy:**
- The question in Young Serif (`panel-title` at 21px on phones), with one helper line in `ink-soft`.
- Quick-answer chips, if the prompt has them. One tap picks one; a second tap clears it.
- The answer field: a `glass-well`, 16px text so iOS doesn't zoom, growing from two lines to as tall as the sheet allows.
- The speak button inside the field's trailing edge (pattern 14).
- The save line under the field (pattern 12).
- Footer: Back, Skip (a text button), and Next (primary). On the last prompt, Next names the ending ("Set the week", "Done").

**Microinteractions:**
- **Opening on iPhone.** The sheet rises with the question in view and the keyboard down. Tapping the field raises the keyboard. The sheet keeps the caret line in view above the keyboard (track `visualViewport`).
- **Opening on the laptop.** The field takes focus. Tab moves chip, field, speak, Skip, Next.
- **Typing.** Saves a draft 500ms after the last keystroke. Return makes a new line. Command-Return or Control-Return moves to the next prompt.
- **Chips and words together.** Picking a chip doesn't clear the words, and the words don't clear the chip.
- **Next.** Marks the answer `final`, slides the next prompt in from the right in 240ms (a crossfade with reduced motion), and keeps the keyboard up if it was up.
- **Back.** Shows the earlier answer, still editable.
- **Skip.** Moves on and stores an empty final answer. No confirmation, no warning.
- **Leaving midway.** Closing the sheet keeps the drafts. The ritual button then reads "Pick up the Wednesday check" until its window closes.
- **Long answers.** Never cut off. On the laptop, the field caps at 50% of the window height and scrolls inside.

**Rules:**
- One question per screen on phones. On the laptop, a ritual can show two short prompts together only when both have chips.
- Never ask a prompt the person has already answered in this run. Show the answer instead.
- Answers are never scored, counted or summarized back at her.

## 14. Speak button

**Job:** Turn speech into words in the field on both devices, and fall back gracefully on the iPhone home-screen app, where browser speech recognition is unreliable.

**States:**
- **Ready:** a mic outline in `ink-soft`.
- **Listening:** the mic fills with `seafoam`, and a slow ring pulses (static with reduced motion). The label reads "Listening. Tap to stop."
- **Hearing:** words in progress appear at the caret in `ink-faint`, and settle into `ink` when final.
- **Stopped:** back to Ready. The words stay, and the save line shows "Saved".
- **Fallback:** "Tap the mic on your keyboard." The field takes focus so the iOS keyboard and its dictation mic come up.

**Logic:**
1. If `SpeechRecognition` or `webkitSpeechRecognition` exists, start it with `continuous` and `interimResults`, in en-US.
2. If it throws, or gives no result within four seconds of starting, or stops producing results mid-answer, stop it and switch to Fallback for the rest of the session on that device.
3. If it doesn't exist, the button goes straight to Fallback.
4. Stop on a second tap, on two seconds of silence after a final result, on Next, or when the sheet closes.
5. Inserted words go at the caret with a leading space if needed. They never replace a selection unless one is made.
6. The answer's `via` records `speech`, `keyboard` (an insert of more than 12 characters at once while focused) or `typed`.

**Rules:**
- The first time, the browser asks for microphone permission. If it's refused, the button switches to Fallback and says so once.
- Nothing is recorded or sent anywhere except through the browser's own recognition. Audio isn't stored.
- Later option: record with `MediaRecorder` and transcribe on the backend. Only if the fallback proves annoying in real use.

## 15. Sign in

**Job:** Get the real pool onto a device once, and then never ask again.

**Flow:**
1. The data menu reads "Open my pool". The sheet asks for an email.
2. "Send a code" sends a six-digit code. The field below takes it with `autocomplete="one-time-code"`, so iOS offers it from Mail in one tap.
3. Right code: "Your pool is here." Any local entries from before offer to merge (see the data system).
4. Wrong or expired code: "That code didn't match. Send a new one?" Nothing else.

**Rules:**
- No passwords, and no magic links. A link opens Safari, not the home-screen app.
- Stay signed in until Beth signs out from the data menu.
- The demo never shows sign-in. The data menu there reads "Sample year. Nothing here is saved." with a link to the real pool.

## 16. Home-screen app

**Job:** Make the bookmark on the iPhone home screen feel like an app.

**Needs:**
- A web app manifest with `display: standalone`, the creature icon set, a `theme_color` of `pool-bench`, and `start_url` of the real pool, not the demo.
- An apple-touch-icon at 180px.
- Safe-area padding on the nav bar and the bottom sheet (`env(safe-area-inset-*)` with `viewport-fit=cover`).
- No browser-only gestures: every swipe has a button.
- Resuming from the background re-reads the clock and pulls new rows, so the light and the data are right the moment it's opened.

**Laptop:** Same URL in a pinned tab or a Safari web app. Keyboard shortcuts:
- `T`: tide check
- `R`: the open ritual
- `D`: the time dial
- `Esc`: back to the pool

---

## Words

| Moment | Say | Never |
| --- | --- | --- |
| A fourth action | Pick three. The rest can float. | You're overcommitted |
| Low tide | Small day. Still counts. | Rest day! |
| An anchor carried twice | Shrink it or let it go. | Overdue |
| Letting go | Let go. The pool doesn't mind. | Failed |
| Coming back | Let's keep it real. What slipped? | Welcome back! You missed 9 days |
| A skipped prompt | (nothing) | Are you sure? |
| Speech not available | Tap the mic on your keyboard. | Voice input is not supported |
| Waiting to sync | Saved on this phone. | Sync failed |
| A drifting pillar | The octopus is resting. Ten minutes on the draft wakes it. | My voice needs attention |
| A season | Resting on purpose through July: the move. | Paused |
