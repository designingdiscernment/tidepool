# Tidepool data format

Tidepool owns its data. This file describes the backup file, version 1. Since December 22 the app no longer keeps this document in `localStorage`: it saves table rows in a local database on each device and syncs them (see `docs/data-system.md`). The file format below still downloads and loads as before; it is rewritten as version 3 in a later phase. "Your data" (the ⋯ button beside the clock face) downloads it and loads it back.

Words and dates only. Nothing in this format counts, scores or streaks.

## Full backup

What "Download my data" writes, and what "Restore from a file" (under "Manage my data") accepts to replace everything on a device.

```json
{
  "app": "tidepool",
  "version": 1,
  "entries": [
    { "d": "2027-01-06", "p": "lead", "k": "tend" },
    { "d": "2027-01-06", "p": "lead", "k": "wednesday", "t": "On course." },
    { "d": "2027-01-05", "p": "voice", "k": "stage", "t": "Retreat essay", "x": "Edit" }
  ],
  "days": { "2027-01-06": { "tide": 1 } },
  "weeks": {
    "2027-01-04": { "anchors": [ { "t": "Finish the retreat essay draft", "s": "Write one bad sentence", "p": "voice", "log": [["2027-01-05", "Drafted Tuesday. Edit and publish left."]], "done": "2027-01-09" }, { "t": "Revise the leadership case study", "p": "lead" }, { "t": "Two strength sessions", "p": "body" } ], "dropped": "2027-01-03T09:40", "headline": "One essay, out of your head." }
  }
}
```

- `d`: the date, `YYYY-MM-DD`, local time.
- `p`: the pillar: `lead`, `body`, `voice`, `wealth`, `play` or `home`.
- `k`: the kind of entry, below.
- `t`: text. `x`: an extra value, where the kind needs one.

| `k` | Meaning | `t` | `x` |
| --- | --- | --- | --- |
| `tend` | The pillar was tended that day. Out today, settled within the week, tucked away after that. | | |
| `saved` | A saved line (a trace) | the line | |
| `ink` | A line the octopus inked (a trace) | the line | |
| `wednesday` | A Wednesday drift check note (a trace) | the note | |
| `fullmoon` | A full moon answer (a trace) | the answer | |
| `compass` | The pillar's 2027 compass from this date on | the sentence | |
| `next` | One small next step from this date on | the step | |
| `move` | Leadership: a deliberate move | the move | |
| `workout` | Strong body: a planned workout | the workout | `reset` if it came from the weekly reset |
| `outing` | Connection and play: an outing or a build | what it was | |
| `stage` | My voice: an idea moved to a stage | the idea | `Seed`, `Draft`, `Edit` or `Out` |
| `step` | Home and harbor: a move step changed status | the step | `Later`, `Next`, `Now` or `Done` |

`days` holds the tide per day (0 low, 1 mid, 2 high) and `check: true` once that day's tide check is done. `refill: true` marks a day the wave filled the pool: it lifts the water and the looks and is not care. `weeks` is keyed by the Monday.

### A week: the anchor plus two

A week's `anchors` holds up to three priorities, ranked, each in a different pillar. The first is the anchor. Each has:

- `t`: the priority, in her words
- `s`: its smallest version. The anchor always has one; the second and third are a single line and usually have none
- `p`: its pillar
- `log`: dated lines saying where it stands
- `done`: the day it was finished

The week itself can hold:

- `dropped`: the moment the week was dropped into the pool on Sunday (`2027-01-10T10:00`). The card shows the week from then on
- `headline`: how she says the anchor to herself. It is the title zone's first line all week. Without one, the anchor's text is used
- `sunday`: that Sunday's answers, kept so the scene can be left and picked up, and so later suggestions can read them:
  - `last`: one item per priority of the week before, in rank order: `p`, `text`, `result` (`done`, `partly` or `not`), and after a slip `why` (`avoided`, `big`, `other` or `gone`), `words` (her own) and `next` (`carry`, `change`, `shrink` or `let`; `change` comes with `to`, its new wording for this week)
  - `moved`: the "also moved" lines she kept: `p` and `line`
  - `took`: `asis` or `edited`, and `from`: `rules` or `ai`
  - `step`: where she was, while the scene is unfinished
- `notes`: a "This week" line per pillar

**Done and dropped are different things.** `done` on a priority means it was finished. `dropped` on the week means the Sunday moment.

Older files still load and read the same way, and are only saved in the new shape when that week next changes:

- a single `anchor` instead of `anchors`
- one or two anchors
- `dropped` on an anchor, which meant finished and is read as `done`
- `set` on the week, which is read as the week's `dropped`
- `h`, two headline lines, used when there is no `headline`

In the pool's `weeks` table the anchor is the `anchor` column and everything else rides in `extra` (the second and third priorities as `anchor2` and `anchor3`).


## Week plan (from the weekly-reset skill)

The one door for a guest. "Restore from a file" adds the workouts to Strong body and never adds the same workout twice (same date and title). Everything else stays as it is, and the app works the same with no plan loaded.

```json
{
  "tidepool": "week-plan",
  "version": 1,
  "week": "2027-01-04",
  "workouts": [
    { "date": "2027-01-04", "title": "Lower body strength" },
    { "date": "2027-01-07", "title": "Upper body and carries" },
    { "date": "2027-01-09", "title": "Reformer Pilates" }
  ]
}
```

## The sample year

`?demo` runs on a generated 2027 (`src/sample-2027.js`) held in memory only. It never reads or writes `tidepool.v1`. Previewing a moment with the time dial works on a copy that is dropped on "Now", in both modes.

## Activities, care and Small day (redesign phase 2)

- `activities` (optional): `[{ "id": "strength", "name": "Strength session", "feeds": ["body"] }]`. When absent the app uses its sample defaults. `feeds` lists one or two pillars.
- A logged activity is one entry per pillar it feeds: `{ "d": "2027-01-06", "p": "body", "k": "act", "a": "strength", "t": "Strength session" }`.
- `days["2027-01-06"].small: true` marks a Small day: nothing fades that day.
- `born`: the date the pool started. Vitality is worked out from entries of kind `tend` and `act` from that date on; it is never stored.

## Ritual answers (redesign phase 4)

- A typed activity: `{ "d": "...", "p": "home", "k": "act", "a": "free", "t": "Unpacked two boxes" }`.
- A ritual answer about a pillar: kind `wednesday` or `fullmoon` with `"r": 1` (one per pillar per day; rewording replaces it).
- `days[date].r`: which rituals were finished that day, for example `{ "anchor": true }`.
- `days[date].feel`: full moon feelings in words, for example `{ "playful": "Some days" }`. `days[date].find` and `days[date].theme`: the month's find and next month's theme.
- Clearing a next step is a `next` entry with empty text.

## Traces (the pillar view)

`store.traces(p, from, to)` is a read, not a new kind of entry: nothing new is saved. It returns what one pillar was fed between two dates (both included), newest first, as `{ d, kind, t }`:

- `d`: the day, `YYYY-MM-DD`.
- `kind`: `''` for an activity (entries with `k: 'act'`, including her own words logged with `logFree`, which have `a: 'free'`), or `Saved line`, `Ink line`, `Wednesday note`, `Full moon answer` for her lines (`k`: `saved`, `ink`, `wednesday`, `fullmoon`), or `Came back` for a day the pillar returned from a rest (worked out from care, not stored).
- `t`: the words.

Tending with words in the pillar view writes two entries for the day: `{ d, p, k: 'act', a: 'free', t }` (the trace) and the usual `tend`. Words and dates only; no totals are kept or returned.

## The year's plan and touches (December 27)

`plan` is a top-level key: one object per pillar (`lead`, `body`, `voice`, `wealth`, `play`, `home`), each `{ compass, boundary, phase, cadence: 'week' | 'month', rest, evidence: [text], weekly: [{ t, n? }], stretch: [text], monthly: [text], touches: [{ t, r? }], milestones: [{ t, d? }] }`. `n` is how many a week when a rhythm has a number; `r` is the index of the weekly rhythm a touch counts toward. In the pool it rides in the year row's `extra`, with no column of its own.

A plan file for loading through Your data: `{ "tidepool": "year-plan", "year": 2027, "pillars": { "body": { ... } } }`. It replaces the plan of the pillars it names and leaves entries alone. Real plans are never committed.

A touch is one thing she did. It is an `act` entry per pillar it fed, all sharing `x: "g:<id>"`, so it shows in each pillar's history and counts once. Older `act` entries with no group id are matched by day, activity and words. A partial step on a week's priority is a dated pair in that priority's `log`.

## The week's room, rest and changes (December 27)

On a week: `sunday.capacity` (`more`, `usual`, `low`) and `sunday.capNote`; `sunday.rest`, the pillars left out on purpose; `sunday.last[i].result` may also be `later` (set down on purpose) or `gone` (no longer relevant). `changes` is a list of midweek decisions, oldest first: `{ d, kind: 'keep' | 'reduce' | 'replace' | 'defer' | 'capacity' | 'note', i?, from?, to?, note? }`. A priority that was reworded keeps its first wording in `o`; one set down for now has `defer` (the date).

## Monthly reviews (December 28)

`reviews` is a top-level key, one per month: `{ "2027-03": { d, answers: { changed, proud, compass, way, capacity, more, stop }, pillars: { lead, body, ... } } }`. `d` is the day it was last written. It rides in the year row's `extra` and is kept in a full backup.

## Ahead, and the export's version (December 28)

`ahead` is a top-level key: `{ items: [...], links: [...] }`. An item is `{ id, kind, p, t }` plus, by kind: `date`: `d?` (iso), `dep?` (what it waits on), `ps?` (other pillars); `fund`: `target`, `have`, `per` (a month), `asof` (the day the figures were entered); `scenario`: `lines: [{ t, n, kind: 'in' | 'out' | 'maybe' }]`, `asof`. A link is `{ id, a, b, t }`: two pillars and what connects them. Figures are whatever she typed; nothing is fetched from anywhere.

A downloaded backup carries `format` (now 2) beside `version`. Format 1 files (no `format` key) still load. A file with a higher format than the app knows is refused. Loading a backup is either a merge (add only what is missing here; nothing here is changed) or a full replace, and she chooses.
