# Personal planner PRD

Dec 16, 2026 · @Beth

## Summary

Tidepool is a private planner for one person. Its landing page reads "Beth's Tidepool," with her word for 2027, Inhabit, underneath. It turns six ambition pillars into a one-minute daily check, a Sunday reset, a Wednesday drift check and a monthly vision date.

The pillars live in an illustrated tide pool. Tend one and its creature comes out. Skip it and the creature tucks in to wait. Nothing dies, nothing scores you, and nothing counts streaks.

**Depth sits one touch below the surface.** Touch a creature and the pool pulls in around that pillar, with a pane of wet glass rising out of the water. It holds that pillar’s 2027 intention, this week, recent traces and one next step. The pool also follows the real time of day, and each ritual has its own scene.

**The problem to solve is quitting, not forgetting.** Beth's own record shows what happens when tracking gets heavy:

- The [2025 habit tracker](https://app.notion.com/p/1ff0fbeacc0f81e988b8c236dd03cd31) had eight daily checkboxes. It holds marks on four days.
- The [August 2025 reflection](https://app.notion.com/p/1ff0fbeacc0f81f58dfce2c019c1bf56) asked for 29 progress checks. All 29 are blank, but the open questions above them got long, honest answers.
- The [2025 wrap-up](https://app.notion.com/p/2d80fbeacc0f8006874dc4142c020e52) says the monthly checklist happened twice, then felt constraining.
- Other habits held after the trackers went quiet: Pilates, Rue's walk, morning skin care, a weekly look at spending, and a calm first hour.

So the planner follows three rules:

1. **Track only what needs help.** Habits that already hold stay off the list.
2. **One minute is enough, and depth is always there.** The daily check still takes three taps. Everything deeper is one touch away and never required.
3. **Intentions work like a compass.** Any pillar can change direction mid-year without counting as failure.

## Direction, December 18: the environment moves, the app does the sorting

Beth tested the build and changed direction. Where this section and a later one disagree, this one wins.

**What was wrong.** Floating pieces competed for space and nothing had a home. Prompts made her sort her own life into pillars. Nothing showed how an action tends a creature.

**Layout: three states.**

- **Home.** Title zone top left (the day's headline). One nav bar top right holds everything that floats: time, the ritual entry point, the data menu and the time dial. The pool sits centered. Nothing floats over the pool. The dial opens from the nav bar as a popover and closes once a time is chosen.
- **The anchor card** has a fixed place under the title zone and holds the one or two big things for the week. Before the Sunday refresh it invites her in ("Set this week's anchor") with last week's anchors faintly beneath, marked done or carried over. After, each anchor names its pillar with that creature's mark, opens that pillar's focus on a tap, and says where it stands in words ("Drafted Tuesday. Edit and publish left."). Working on an anchor counts as an activity for its pillar. A finished anchor drops: it sinks and settles on the sand, and the card keeps a quiet "Dropped Thursday" until the next refresh. Unfinished anchors come back on Sunday with three choices: carry over, shrink, or let go. Never "overdue." On a Small day the card shows smallest versions. In focus it folds to a slim strip.
- **Pillar focus, wide.** The pool pans right, partly off the edge; the chosen creature stays in view. The panel takes the left column under the title zone and runs past the bottom. The page scrolls and the pool stays put.
- **Pillar focus, narrow.** The pool pans up, partly off the top. Panels stack below in a grid, two columns at tablet widths and one on phones. The page scrolls.
- Focus is a camera move, not a modal. Reduced motion gets a crossfade.
- **Bare rock is a handle (December 28).** A panel may cover a creature; dragging the rock slides the whole pool so it can be seen. The pool stays where she leaves it until she reloads, and a "Center the pool" button brings it back. "Slide aside" in the time strip does the same without dragging.
- **The ocean is above the pool (December 28).** Dragging the rock down brings it into view: surf breaking on the rock, lit by the hour. "The ocean" in the time strip is the plain button.
- **The wave (December 28).** Dropping the week's anchors brings a wave in from the top. It covers the pool, slides back and leaves it full, whatever last week looked like. Every creature is at least steady, and the water settles from there through the week. Traces, dates and history don't change.

**Pillar panels answer, in order:** Today (one concrete action, one tap to mark it done), This week (the marker, what has happened, and the pillar's anchor in full), Toward (the 2027 compass), History (traces, drifts shown gently, seeds not started yet), and How this tends the pool (one plain line linking actions to the creature). That last line is the most important part.

**The app does the sorting.** Each pillar has a short list of named activities, set once. What she leaves is a trace, in her own words or by one tap, and a trace can tend any number of the six. Her words light the pillars they point at, and she can change any of them (see "Traces and the check-in"). Ritual prompts name the creature and offer real choices. Every answer tends the pool on the spot.

**Tending is a cozy caretaker game.** Each pillar has a hidden vitality that rises with activities and fades by about half over 7 to 10 days, with a floor. Four looks: thriving, steady (today's look), resting, dormant. The water level is care across all six pillars, smoothed over days. One activity revives a creature in two or three seconds. No numbers anywhere. The manual tide control retires; a "Small day" toggle in the title zone shrinks the day and pauses decay.

**Build order:** 1 layout and nav bar (built), 2 activities and vitality, 3 pillar panels, 4 guided rituals rewritten.

## What to take from the three planners

Each planner does one thing very well: Yanny Planner has touch, Routine Tracker has calm, and BodyOS has a point of view. All three also lean on scores or streaks, which Beth has ruled out.

| Planner | Take | Change | Leave behind |
| --- | --- | --- | --- |
| **Yanny Planner** (@viiolini), glowing magenta | Controls you drag and fill, like the sleep dial and water glass. Typing "dentist Tue 4pm" to add an event. | The life wheel becomes the tide pool: the same whole-life view, with no score in the middle. | Life score, medals, streaks, an AI coach on every card |
| **Routine Tracker** (@ethereallunica), warm stone neutrals | The quiet canvas, the week strip, and the stacked stones that show the day's balance as a picture. One-tap mood and energy chips. | The stones become six creatures, each with its own behavior. | 51 items in one day, percent-done headlines, a full expense ledger |
| **BodyOS** (@rayzilient), soft gradient with dark jewel cards | A headline that interprets the day before showing data. Bold sans beside italic serif. Dot-matrix numerals. One dark card for emphasis. | The headline speaks about the week's anchor, not a readiness number. | Calories, macros, readiness scores, week streaks |

Observations come from short screen recordings, so features that never appeared on camera are not covered.

## Pillars and what gets tracked

These are the six pillars for 2027. They start from the [2025 vision](https://app.notion.com/p/1ff0fbeacc0f807c8fcdf217691bbb9d) and shift toward what the [2026 reflection](https://app.notion.com/p/4360fbeacc0f8089a683d27f9c3b084c) says matters now. Each one answers three questions at three speeds:

- **Compass (the year):** what am I trying to make more true in my life?
- **Weekly marker:** what action would move it forward this week?
- **Daily touch:** what’s worth noticing today, if anything?

A daily tap is evidence, not homework. Most pillars have no daily touch at all. The app gives its attention where Beth has said she needs help: strength, spending, writing, career steps, relationships and the move.

| Pillar | Compass for 2027 | Weekly rhythm | Weekly prompt | Daily touch |
| --- | --- | --- | --- | --- |
| **Strong body** (sea palm) | Build strength and trust in my body so I can keep saying yes to the activities that make me feel alive. | Two strength sessions, including the back and joint support work. A third is a stretch, not a requirement. Pilates stays a standing appointment, not a tracked goal. | “Did I make time for the strength work I planned? If I missed it, was the plan too big, or did I avoid it?” | Tap only on strength or body-support days. Low tide uses the smallest version of the program, and never becomes a reason to keep postponing a full session. |
| **Quiet wealth** (abalone) | Build the financial freedom to choose where I live and leave work that isn’t serving me, while still enjoying the money I’ve earned. | The existing money ritual, including whether spending supports the move and a buffer. | “What did my money make possible this week? Did any spending trade a longer-term choice for a short-term mood?” | None. Pause before an unplanned purchase that’s mostly about soothing or FOMO. Planned fun belongs in the plan. |
| **Leadership** (sea star) | Move into a better-fit leadership role where I can do meaningful design work, grow people well and use my judgment. | One deliberate career move: an application, a useful conversation, a sharper interview story, or a direct ask for scope or support. One, not a second job’s worth. | “What did I do this week to move toward better work? Where did I lead, and where did I take on a gap that wasn’t mine?” | No streak. Save a trace when she advocates, decides, repairs a team dynamic or chooses not to overfunction. Approval from above is not a goal. |
| **My voice** (octopus) | Make Designing Discernment a steady body of work that helps me clarify my thinking, find my people and test what I might teach. | Protect one writing block and move one idea one stage: notes, outline, draft, revise, publish, or a small workshop. Start at one public piece most months and one paid-offering experiment this year, and review after a quarter. | “What idea moved forward? What’s its next step, and when have I protected time for it?” | Capture a line or question when it shows up. No daily writing quota. |
| **Connection and play** (anemone) | Make room for the sports, silliness and reciprocal relationships that make me feel more alive. | One absorbing activity (a sport, the outdoors or creative coding) and one intentional connection. One activity can do both. Not every studio has to produce a friend. | “What did I do because I wanted to? Who did I enjoy being with? Was there room for my needs in the connection?” | None required. Log a reach-out or a playful moment when it happens. |
| **Home and harbor** (hermit crab) | Move to the Bay Area in 2027 and build a home that works for Rue and me, with the ocean close enough to matter. | Before the move: one concrete step (housing, move money, Rue’s logistics, a visit, a date). During it, “get us through the week” is the anchor. After it: one thing that makes the place feel like ours, or one local routine near the water or people. | “What’s the next real step toward the move, or toward feeling at home where I am?” | None. The move is already a big project. |

**What changed from 2025**

- *Excel Professionally* splits in two. The 2026 reflection describes ambition detaching from the day job, so leadership and voice each get room.
- *Feel Beautiful* folds into Strong body. Its core habit, skin care, already holds.
- *Harmonious Home* grows to include the move planned for summer 2027.
- *Emotional Balance* becomes Connection and play. Both loneliness and weekly creative play come up in the reflections, and both are things to act on.

**Never tracked:** the calm morning, Rue's walks and Pilates, because they already hold. Also never tracked: weight, calories, dating, friendships by name and account balances. Rue still gets a cameo.

## Rituals

Four rituals run the planner, plus a tide turn each quarter. Each ritual asks questions that lead to a decision, not a report on six pillars. Each one feeds the next, so nothing is written twice.

| Ritual | When | Time | What Beth does | What it leaves behind |
| --- | --- | --- | --- | --- |
| **Tide check** | Any time after the calm hour | Under 1 min | Leaves one trace or several, in a sentence or a tap, then taps Done for today. A day with no trace is fine. | A pool that shows the week so far |
| **Set the anchor** | Sunday, 9 AM | 20 min, plus the existing money ritual | Reads last week back. Picks one main anchor and its smallest version, the one to three pillars that deserve attention, and what she’s deliberately leaving out. | A week plan sized to real energy |
| **Drift check** | Wednesday | 3 min | Answers what’s moving, what’s drifting (avoided, or planned too big), and what one change she’ll make before Sunday | One change: reschedule, shrink, ask for help, make a direct ask, or drop it |
| **Full moon** | Last Sunday of the month | 45 min | For each pillar: what’s becoming more true, what’s in the way, and keep, shift or let go | A one-page month and next month's theme |
| **Tide turn** | First Sunday of each quarter | 45 min | Checks each pillar’s compass against the quarter: keep, re-scope, or rest it on purpose | A quarter note per pillar and any planned rest seasons |

### How each ritual looks

Each ritual is a scene in the same pool, with its own light, water and one longer moment of at most three seconds.

| Ritual | Light and water | What the pool does | Its one moment |
| --- | --- | --- | --- |
| **Tide check** | Real morning light | Beth drags the waterline herself. Tapped creatures come out. | The water settles at her level |
| **Set the anchor** | Sunday morning, low gold sun | The camera visits each pillar in turn while last week’s traces surface on glass | The anchor drops, sinks and settles on the sand |
| **Drift check** | Wednesday, bright midday | A light current runs through the pool. Whatever is drifting floats slowly out of place. | She steers the drifting piece back, or lets it go |
| **Full moon** | Night: moonlight and a faint glow wherever she tended this month | The pool turns to Night Tide. The camera walks all six pillars. | One find for the month settles into the pool |

Ritual invitations surface as a glass card in the water during their window and sink again when it closes. They never become notifications, except the single Sunday push.

### Tide check: energy sets the size of the day

Beth drags the waterline to low, middle or high. The plan resizes to match.

- **Low tide:** the anchor shrinks to its smallest version and everything else hides. This counts as a full day, and it never creates a debt to make up tomorrow.
- **Middle tide:** the anchor and the pillars that deserve attention this week show.
- **High tide:** the pool offers one stretch idea.
- **No tap at all:** also fine. Some days have nothing worth recording.

### Prompts, mostly in Beth's own words

- **Daily tide check:** A question that fits the day and the hour ("What did you tend today?" by late afternoon). A sentence, or a tap on one of seven likely rows. As many as she likes.
- **Sunday:** "What has to move this week for the week to feel worthwhile? Which one to three pillars deserve attention? What's the smallest version of the anchor, and what am I deliberately leaving out?"
- **Wednesday:** "What's moving? What's drifting because I’m avoiding it, or because the plan was too big? What one change will I make before Sunday?" Drift is information. It never gets a guilt speech.
- **Weekly, per pillar:** the weekly prompt in the pillar table above. Only pillars Beth picked on Sunday ask theirs.
- **Full moon:** for each pillar, "What's becoming more true? What's getting in the way? Keep, shift, or let go?" A changed goal is never a failure.
- **After seven quiet days:** "Let's keep it real. What slipped?" Then one button: *Start from today*. No backfill and no count of missed days.
- **Tide turn:** for each pillar, "Did this quarter move the compass? Keep it, re-scope it, or rest it on purpose?"

### The yearly payoff

Beth writes an annual reflective essay every December. The planner gathers twelve full-moon pages, the anchors and the saved lines into one source document, in her words. It does not write the essay.

## Prompt spaces: type or speak

Every ritual question is a prompt space: one question, one answer, typed or spoken, saved as Beth goes. The demo hosts the full prompt set from the Rituals section, so every small interaction is built and tested on the iPhone home-screen app and on the laptop before January 3.

### Anatomy

- **The question** in Young Serif, with one helper line under it in Onest.
- **Quick answers** as chips where a question has natural ones (“On course”, “Something slipped”, “Keep, shift, let go”). A chip can stand alone. Words are always optional.
- **The answer field.** It grows with the text and has no character limit.
- **The speak button**, 44px, at the field’s trailing edge.
- **A save line** under the field, in words: “Saved”, “Saved on this phone, syncing” or “Saved everywhere”.
- **Skip and Next.** Every prompt can be skipped, and skipping says nothing.

### How it behaves

| Moment | iPhone, from the home screen | Laptop |
| --- | --- | --- |
| A ritual opens | A bottom sheet, one prompt at a time. The keyboard waits for a tap on the field, so it never jumps up uninvited. | A glass card in the left column. The field takes focus, and Tab moves through chips, field and buttons. |
| Leaving a trace | The arrow, or Return, sends it. The arrow sits at the bottom right of the box and never moves. | The same. Shift-Return makes a new line. |
| Typing a longer answer | The sheet keeps the line being typed above the keyboard. Return makes a new line. | Return makes a new line. Command-Return goes to the next prompt. |
| Speaking | The speak button tries the browser’s speech recognition first. If it’s missing or stalls, it falls back to the iPhone keyboard’s own mic, with the hint “Tap the mic on your keyboard”. | The speak button uses the browser’s speech recognition. Words appear in `ink-faint` while being heard and settle into `ink` when final. |
| Stopping | Tap the button again, or pause for two seconds. | The same, or Escape. |
| Saving | Every change saves to the device within half a second, then to the backend when there’s a signal. | The same. |
| Leaving midway | The draft stays. Next time the ritual opens on “Pick up where you left off.” | The same, on either device: a draft started on the phone continues on the laptop. |
| Offline | Answers queue on the phone. The save line says “Saved on this phone” until the signal returns, and nothing is lost. | The same. |
| Editing later | Any answer can be edited from its pillar’s History. Edited answers keep their date and show “edited”. | The same. |

Speech is the shakiest part. Browser speech recognition on iPhone has a history of not working, or stalling, in web apps added to the Home Screen ([WebKit bug 225298](https://bugs.webkit.org/show_bug.cgi?id=225298), [WebKit bug 321436](https://bugs.webkit.org/show_bug.cgi?id=321436)). The keyboard’s own mic always works, so the fallback is a design requirement, not a nice-to-have. A later option is recording audio and transcribing it on the backend.

Answers are Beth’s words. The app never scores, summarizes or rewrites them, apart from the Sunday read-back she can switch off.

## One backend, phone and laptop

The phone and the laptop read and write the same private database, so Beth can use Tidepool for real and still show it off. The recommendation is Supabase: Postgres with row-level security, email sign-in and a free tier ([Supabase production checklist](https://supabase.com/docs/guides/deployment/going-into-prod)). GitHub Pages keeps hosting the site. GitHub never holds her data.

- **Sign in with a six-digit email code, not a magic link.** A magic link opens in Safari, not in the home-screen app, so the session lands in the wrong place. Once signed in, she stays signed in for months.
- **Local first.** Every write lands on the device first and syncs after, so a dead signal, a train or a flight loses nothing.
- **Merges are boring.** Entries have ids and only add up, so most merges are unions. If the same answer is edited on both devices, the later edit wins and the earlier one stays in its history.
- **One user, locked down.** Row-level security means only Beth’s account can read her rows. No analytics. Export and delete are always one menu away.
- **The demo never signs in.** `?demo` runs on the sample year in memory. It shows every ritual and prompt space without touching the database. Her real pool lives at the same address, behind sign-in.
- **Home screen.** Since iOS 26, a site added to the Home Screen opens as a web app ([iOS PWA notes](https://firt.dev/notes/pwa-ios/)). A manifest and icon make it open as Tidepool, full screen.
- **Asleep databases.** Free Supabase projects pause after about a week with no use. Daily use keeps it awake. If it ever pauses, the app says so in one plain line and keeps saving on the device.

## Depth: pillar focus

Touching a creature takes Beth into that pillar without leaving the pool. The surface stays a one-minute check. Focus is where the year lives.

### Going in

1. **Touch.** Beth taps a creature, its tag, or selects it by keyboard.
2. **The pool pulls in.** Over 0.8 seconds the view glides and zooms toward the creature. Rock around it rises slightly into a closer, more detailed shelf. The rest of the pool softens out of focus and dims.
3. **The creature comes closer.** It is redrawn in more detail: the octopus’s skin texture, the sea star’s tube feet, single anemone tentacles.
4. **Glass surfaces.** A pane rises out of the water beside the creature. It starts blurred and bent by the water, then sharpens.
5. **Moving around.** Sideways swipes or arrow keys glide across the pool to the next pillar. Scrolling the panel looks further back in time, and the pool drifts with it.
6. **Coming out.** Tapping open water, Escape, a swipe down, or “Back to the pool” returns to the surface.

On desktop the creature sits in the left third and the panel takes the right. On the phone the creature sits in the top third and the panel rises from the bottom like a sheet, opening to full height on a pull.

### What each panel holds

Every panel follows the same order:

1. **Pillar name and state**, such as “Strong body, settled”
2. **The 2027 compass:** one sentence Beth writes once and can change any time
3. **This week,** in words: “Two sessions, Monday and Thursday,” never “2 of 3”
4. **Traces,** newest first: what she left for it, Wednesday notes, full moon answers
5. **One small next step,** which she can edit
6. **Linked items** that are specific to the pillar

| Pillar | This week’s marker | Linked items |
| --- | --- | --- |
| Leadership | One deliberate career move | Moves made this month, one line each |
| Strong body | Two strength sessions, three ideal | This week’s workouts from the weekly-reset import; Pilates days |
| My voice | One idea moved forward a stage | Idea stages from the Notion Content database; past ink lines |
| Quiet wealth | Money ritual done: on course or drifting | Nothing else. No balances, ever. |
| Connection and play | One sporty outing or creative coding session, one plan with someone | Recent outings and builds |
| Home and harbor | One Bay Area step, one thing that makes here feel lived in | Move steps, in order |

### Two materials

- **Paper is for what Beth commits to:** the anchor, the week strip, the tide control. It floats and stays matte.
- **Glass is for looking deeper:** pillar panels, ritual invitations and the time dial. It’s wet, dark-tinted glass that bends the water behind it. A thin bright top edge reads like a water line, and faint caustic light drifts through it.
- **Text on glass never moves or bends.** Only the glass edge and the pool behind it refract.
- **Glass is tinted enough that text keeps 4.5:1 contrast** over the brightest caustic it can sit on.

## Time: real and simulated

The pool reads the real local date and time. A time dial lets Beth, or anyone viewing the portfolio demo, preview any hour or day of 2027.

### What the clock changes

| Hours | Light | Pool |
| --- | --- | --- |
| Dawn, about 5 to 8 AM | Low, cool, pink-gray light with long shadows | Still water, few caustics |
| Day, 8 AM to 4 PM | High, white sun | Today’s look, unchanged. This is the reference frame. |
| Golden hour, 4 to 7 PM | Low, warm sun from the west | Long caustics, warm rock |
| Night, after 7 PM | Moonlight | Night Tide: dark water, a faint glow where she tended this week |

The sun also sits lower in winter and higher in summer, so months look different too.

The clock also sets the headline date, the week strip, and which ritual is open:

- **Tide check:** any time after the calm hour, 7 AM by default
- **Set the anchor:** Sunday from 9 AM to Monday noon
- **Drift check:** Wednesday, all day
- **Full moon:** the last Sunday of the month, from 6 PM

The water level is care across all six pillars, not the real ocean. Small day is how Beth says she has less to give.

### The time dial

- **A round glass dial** with two rings: 24 hours inside, the days of the month outside. Ritual days carry small marks: an anchor on Sundays, a wave on Wednesdays and a moon on the last Sunday.
- **Scrubbing relights the pool live.** It snaps gently to ritual moments, and arrows in the center step through the months of 2027.
- **Keyboard:** arrow keys move by hour, and Shift with arrows moves by day.
- **Preview is clearly marked.** A glass banner reads, for example, “Previewing Sunday, January 31, 9 PM.” “Now” returns in one tap.
- **Preview never writes real data.** Anything entered goes to a sandbox that is cleared when she returns to now.
- The dial lives in the nav bar and opens as a popover. It closes once a time is chosen.

## Design direction

A calm page with one lively window. Routine Tracker's warm quiet fills the page, BodyOS's voice writes the headline, and Yanny Planner's touch lives inside the pool.

The ocean theme comes from Beth. Her 2025 board used an anchor as its icon. Her prompts already ask what's "drifting." The move is toward the sea.

The mockups below show the first layout only. The live build is at [designingdiscernment.github.io/tidepool](https://designingdiscernment.github.io/tidepool/), and its look comes from [Tidepool visual concepts](https://claude.ai/artifact/5fJmCHu2c97uan16xu889b).

![Today screen, first flat mockup](mockups/v0-flat-today.png)

*Today on the laptop. Sample content.*

![Phone screens, first flat mockup](mockups/v0-flat-phones.png)

*A low-tide day, the drift check and the monthly full moon on the phone. Sample content.*

### Rules

1. **One dark, colorful thing per screen.** Everything around it stays paper and ink.
2. **Play must do a job.** Creatures show which pillars have had attention. The waterline sets how much to plan. Decoration with no job gets cut.
3. **Read first, then look.** Every screen opens with a plain sentence about the day, followed by an italic aside.
4. **Decline is visible but gentle:** resting, closed, pale, on dry rock. Never dead, wilted, red or labeled with a count. Coming back is always faster than drifting away.
5. **One surprise at a time.** Rue trots along the shore now and then, with no tap target and no meaning.

### Visual language

> Replaced on December 20 by the design system in `docs/design-system/` (type, color, materials, light, layout, components). The table below is the starting point it grew from, kept for history.

| Element | Choice | Where it comes from |
| --- | --- | --- |
| Page | Parchment `#FAF6EC`, cards `#FFFDF7`, ink `#23261F` | Light theme of bethdoes.design, warmth of Routine Tracker |
| Accent | Olive `#5C6B2F` for selected choices | Beth's brand accent |
| Pool | Deep water `#17302F`, tide `#2B6A6C`, sand `#E2D3AC` | BodyOS's jewel cards |
| Creatures | Coral `#E8835F`, anemone pink `#D58BA8`, glow `#D9E26A` | Yanny Planner's energy, the pink of the 2025 board |
| Headline | Hanken Grotesk bold, then Newsreader italic | Shelf to Self's type pair, BodyOS's rhythm |
| Numbers | Dot-matrix numerals, for dates and steps only | Yanny Planner and BodyOS |
| Motion | Slow drift, one quick wiggle on tap | The pace of a real tide pool |

Hex values are starting points to reconcile with the bethdoes.design tokens. Ink and olive on parchment pass AA for text, at 14.2:1 and 5.4:1.

### Voice

Short, dry and kind. It talks like a friend who has read the notes.

| Moment | Say | Not |
| --- | --- | --- |
| Low-energy day | Small day. Still counts. | You've got this! |
| Anchor finished | Dropped it. | Amazing work! 5 in a row! |
| Pillar ignored | The oyster's busy. No rush. | Quiet wealth needs you |
| Return after a gap | Let's keep it real. What slipped? | You missed 9 days |

## Requirements and scope

Version one is a private, installable web app: plan on the MacBook, tend on the iPhone. P0 is the smallest thing that can run one full month.

| Priority | Requirement | Done when |
| --- | --- | --- |
| P0 | **Today:** headline, anchor, tide control, pool | A tide check takes under a minute on the phone |
| P0 | **Pool states:** each creature is out, settled or tucked away | Six pillars read at a glance, with text labels as well as art |
| P0 | **Time engine:** the real date and time set the light, week strip and open ritual | At 9 PM the pool is at night, and on Sunday morning the anchor invitation is waiting |
| P0 | **Time dial:** preview any hour or day of 2027 | Any ritual is two moves away, and “Now” returns in one |
| P0 | **Pillar focus:** touch a creature and the pool pulls in around it | The move takes under a second and works by tap, tag and keyboard |
| P0 | **Glass panels:** compass, this week, traces and next step for each pillar | Every panel shows words and dates, never counts |
| P0 | **Sunday scene:** read back, one main anchor and its smallest version, one to three pillars, and what’s left out | The week is set in 20 minutes |
| P0 | **Prompt spaces:** every ritual question typed or spoken, with the keyboard-mic fallback on iPhone | The Wednesday check takes three minutes one-handed on the phone, or by keyboard alone on the laptop, and saves as she goes |
| P0 | **Full moon scene:** per pillar, what’s becoming more true, what’s in the way, and keep, shift or let go | Produces a one-page month |
| P0 | **Sample 2027:** a full year of example entries | Panels and rituals look lived in during the demo, and preview never touches real entries |
| P0 | **One backend:** email-code sign-in, local first, works offline | An answer spoken on the phone shows on the laptop within seconds, and a dead signal or a cleared browser loses nothing |
| P0 | **Coming back:** seven quiet days opens the return prompt | One tap gets to today, with no missed-day count |
| P0 | **Reduced motion for every scene** | Focus, dial and rituals all work as composed stills with fades |
| P1 | **Notion link:** read idea stages from the [Content database](https://app.notion.com/p/3b20fbeacc0f80faadfdeff1e0bb9301) | Moving a draft in Notion brings the octopus out |
| P1 | **Weekly Reset import:** accept the week's plan from the skill | No workout is entered twice, and the app still works with the skill switched off |
| P1 | **Calendar:** add by typing a phrase, see the week strip | "Pilates Wed 5:30" lands on the right day |
| P1 | **One Sunday push at 9 AM** | It is the only push the app ever sends |
| P1 | **Essay pack:** export the year to Notion | Twelve months arrive on one page |
| P2 | Seasonal pools matched to Shelf to Self's quarters | Art changes each quarter, layout does not |
| P2 | Home Screen widget showing the pool | Tending works without opening the app |

### What this planner does not do

It sits above the tools Beth already has and points to them.

- **Workouts and meals** are planned by the weekly-reset skill and only shown here.
- **Health data, medication and symptoms** stay in the health companion app.
- **Reading plans** stay in Shelf to Self.
- **Budgets and balances** stay in Rocket Money and the [money ritual page](https://app.notion.com/p/3570fbeacc0f80f0b164fb0db119098e).
- **No** sharing, AI coach, streaks, points, or second user.

AI has one job in version one: drafting the headline and the Sunday read-back from Beth's own entries. She can edit or switch off both.

### Standing on its own

Tidepool replaces the Weekly Reset app shell, but it never depends on the skill. It is its own website, in its own Claude Code project, from the first release.

- **The app owns the data.** Pillars, anchors, reflections and history live in Tidepool's storage.
- **The skill is a guest.** It can hand Tidepool a week's plan in one documented file format. Anything else could use the same door later.
- **Sunday works by hand.** Beth can set the whole week inside the app with no AI and no import.
- **A public demo ships with it.** Sample data sits behind a separate link, so the portfolio version never touches private entries.

### Accessibility

Meet WCAG 2.2 AA. Every creature state has a text label, the tide control works by keyboard and buttons as well as drag, and reduced motion swaps animation for a still pool.

### Release plan

| Release | Target | Contents |
| --- | --- | --- |
| First anchor | Jan 3, 2027 | Today, time of day, time dial, pillar focus with glass panels, Sunday scene, the shared backend with sign-in |
| First full moon | Jan 31, 2027 | Prompt spaces with typing and speech, Wednesday and full moon scenes, return flow |
| Connected | Feb 28, 2027 | P1, only if January held |

Dates assume a few hours a week. If time runs short, cut creature animation before cutting a ritual.

## Success, risks and open questions

The planner works if Beth is still using it in April. The 2025 monthly ritual lasted two rounds, so the bar is three.

**Signs it's working**

- Three full moons finished: January, February and March 2027.
- At least three Sundays a month with an anchor set.
- She comes back within a week of any gap.
- She can answer "what's drifting?" without opening a spreadsheet.

**Signs it's going wrong**

- More than 15 minutes a day in the app.
- Tapping creatures to please the pool. If that happens, hide the pool for a week and see what's missed.
- More than one main anchor, or more than three pillars asked for attention, in a week.

| Risk | Response |
| --- | --- |
| Building the planner replaces doing the things in it | Freeze features after each release for a full month of use |
| Depth brings back the heavy tracking that made her quit | Panels hold words, dates and traces, never counts. The surface works without ever opening one. |
| Glass and focus effects slow the phone down | Measure on an iPhone first. If live blur drops frames, draw the glass inside the water shader at lower resolution. |
| The pool gets old once the novelty fades | Each full moon adds one small find to the pool, tied to that month's theme, and the light changes with the hour and season |
| A fourth personal app splits attention with Shelf to Self and the health app | Make this the front door, and retire any screen it repeats |
| Private reflections leak | One account with row-level security, no analytics, full export and delete. The demo runs only on sample data and never signs in. |

### Decisions, December 16

- **Pillars:** the six stand. Leadership is the career pillar. Connection and play covers sporty hobbies and creative coding.
- **Word for 2027:** Inhabit. Live in the move, the creative work, the body and the relationships, without treating them as a waiting room.
- **Weekly Reset:** Tidepool replaces the app shell. The skill can fill it, and the app stands alone.
- **Strength:** two sessions is the weekly marker, and three is ideal.
- **Name:** Tidepool, with "Beth's Tidepool" on the landing page. Check it against existing apps before any public launch.
- **Depth:** the surface stays a one-minute check. Pillar focus and glass panels hold the depth, every ritual gets its own scene, and the pool follows real time with a dial to preview any moment. The Still Water pool itself is not to change.

### Decisions, December 21


- **One main anchor a week.** Other pillar actions are options or next steps, not obligations.
- **Daily touches only where help is needed.** Strength gets one. Wealth, play and home have none. Voice and leadership save a line when one appears.
- **Prompt spaces everywhere.** Every ritual question can be typed or spoken, and the demo hosts the full set.
- **One backend.** Supabase holds the real pool for both phone and laptop. GitHub Pages hosts the site and the demo, and holds no data.

## Built December 18: activities and vitality (redesign phase 2)

Care moves the water, and so does the wave when a new week's anchors drop. Each pillar's hidden vitality rises with a logged activity or a tending gesture and fades by half in about eight days, to a floor. Four looks: thriving, steady (the designed pool), resting, dormant. One activity from the floor reaches steady, and the creature gets its water and color back in about three seconds. Small day replaces the tide control. The check-in asks "Did any of these happen today?" and does the sorting. No number is shown anywhere.

## Built December 18: pillar panels (redesign phase 3)

Each panel answers, in order: Today (one action, one tap to mark it done), This week (what happened, the anchor in full, the plan, one small next step), Toward (the 2027 compass), History (her lines, each rest and return said gently, activities not started yet), and How this tends the pool (one plain line that names the creature, how it is, and what one more does).

## Built December 18: guided rituals (redesign phase 4)

One button in the nav bar opens a walkthrough, one question at a time. Every ritual starts with the daily check-in by activities (typed entries get a suggested creature, confirmed in one tap). The Sunday refresh reads last week back (carry over, shrink it, let go) and ends by setting one or two anchors, each tied to a creature with a smallest version. The Wednesday check names what's going well and what's drifting by creature and offers a real reset. The full moon asks about playful, peaceful and inspired in words, walks the six creatures, and ends with one find and next month's theme. Each answer lights its creature's label and moves the water.

## Direction, December 27: a personal life dashboard

Beth's brief of December 27 widens Tidepool from a daily planner to a dashboard she can read back and plan from. Three decisions shape it:

- **Numbers only where she digs.** Home, the pool and status lines stay in words. A plain count against a rhythm she set ("one of two") and charts appear only in Week, Month, Year, History and Ahead. There is still no score, streak or percentage anywhere, and no single number for her life.
- **Her plan is private.** The repo and the demo hold an invented plan and invented figures. Her real plan loads once from a file into her signed-in pool.
- **History is reached through the time pill.** Opening it is deliberate, and the further back she looks, the more the pool steps behind the dashboards.

What it added, in four steps (all built December 27 and 28, none needing a database change):

1. **Plan, touches, check-in.** Each pillar has an editable plan (compass, boundary, evidence, weekly and monthly rhythm, daily touches, milestones, cadence, resting on purpose). One thing she did can tend several pillars and counts once. Touches can be changed or taken back. The check-in asks "What did you tend today?" and one tap is enough.
2. **The week.** Sunday gained "set down on purpose" and "no longer relevant" as outcomes, a capacity step, and "what are you leaving out on purpose?". The midweek check records changes to the plan and keeps the first wording. The Week view reads the whole week in one place.
3. **Looking back.** Week, Month, Year and History share one view with charts that each have a sentence and a list version. Insights state only what the records show and never give a reason. "Nothing written" is always worded as unlogged, not as nothing done. The monthly review asks seven questions and one per pillar, and is saved per month.
4. **Looking ahead.** Dates and decisions with what they wait on, forecasts from her rhythms, funds and monthly scenarios worked out from figures she types in (labeled Forecast or Scenario, dated, with no growth assumed and no advice), and connections between pillars that always say why they are shown: she named them, or she logged something for both. Figures can be hidden. Tidepool connects to no bank and moves no money.

Rules kept from before: nothing dies, decline is gentle, the app does the sorting, the pool at rest does not change, and every gesture has a plain button.

Not built: a year-end reflection and next-year planning, comparing two ranges side by side, logging while previewing a past day (the Week view's "Add something to a day" covers the week shown), status lines that quote a count, and the `suggest-week` function.

## Traces and the check-in, December 28

Beth tried the first sentence box and sent notes. What she said, and what changed.

**Two words, two meanings.**

- **A trace** is one thing she did, in her words or by a tap. It is the unit everything else reads: the pool, the pillars, the calendars. The word is the same everywhere (home, the + menu, pillars, Week, Month, Year, History) so she can find it later.
- **A check-in** is the day. It holds as many traces as she likes and ends when she taps **Done for today**. Leaving a trace never ends it. Closing the box only means she'll come back.

| Her note | What it does now |
| --- | --- |
| The buttons fell off their line when the text wrapped | The box is a composer: words on top, and a bar under them that never moves, with the mic and an arrow |
| Her sentence repeated below as a duplicate, and nothing said how to finish | Her line is never repeated while she writes. The arrow sends it: asleep when the box is empty, lit in the pillar's color when it can go, a check for a moment once the trace is left |
| Call it a trace | Done throughout |
| One trace should reach several of the six | While she writes, the six show as switches under the box. The ones her words point at are already on, and any number can be. If none is on, the arrow asks "Who does this trace tend?" |
| She wanted to add more after one sentence | The box clears and stays ready: "Trace left. Add another, or tap Done for today." |
| Make a trace and a check-in feel different | "Traces today" lists what she left. "Finished adding? Done for today" is its own row. Home then reads "Checked in for today." with the pillars by name |
| Days with traces should be brighter looking back | A day with a trace is plainly lit in Month, Year, History and each pillar's calendar, and brighter the more traces it holds. A day without stays faint. Pointing at a day quotes its traces |
| Remind her of the pillar with the creature | The pair shows together wherever she chooses or reads back a trace, and in the rituals: "Body, Sea palm" |
| Connect the states | Turning a pillar on names its creature on the pool while she writes. A trace arrives in its creature's color and that creature moves |

**A trace can be changed.** Tapping one opens the six again. Its check takes it back, with "Put it back" beside the message.

**One sentence is one trace.** An earlier version cut a sentence into several. That is what read as a duplicate, so her words now stay whole.

**Pairing the names is for the habit-building phase.** Beth expects to stop needing it. When she says so, the reminders can come down to the creature's mark alone. Everything reads the pair from one place (`src/marks.js`).

Not built: putting a rambling spoken day into tidier words. That needs the paused server function.
