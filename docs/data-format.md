# Tidepool data format

Tidepool owns its data. This file describes the backup file, version 1. Since December 22 the app no longer keeps this document in `localStorage`: it saves table rows in a local database on each device and syncs them (see `docs/data-system.md`). The file format below still downloads and loads as before; it is rewritten as version 3 in a later phase. "Your data" (the ⋯ button beside the clock face) downloads it and loads it back.

Words and dates only. Nothing in this format counts, scores or streaks.

## Full backup

What "Download my data" writes, and what "Load from a file" accepts to replace everything on a device.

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
    "2027-01-04": { "anchors": [ { "t": "Finish the retreat essay draft", "s": "Write one bad sentence", "p": "voice", "log": [["2027-01-05", "Drafted Tuesday. Edit and publish left."]], "dropped": "2027-01-09" } ] }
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

`days` holds the tide per day (0 low, 1 mid, 2 high) and `check: true` once that day's tide check is done. `weeks` is keyed by the Monday. A week's `anchors` holds one or two, each with `t` (the anchor), `s` (its smallest version), an optional `p` (its pillar), `log` (dated lines saying where it stands) and `dropped` (the day it was dropped). `h` can hold the two headline lines, `set` the moment the week was set at the Sunday refresh, and `notes` a "This week" line per pillar. Older files with a single `anchor` still load.

## Week plan (from the weekly-reset skill)

The one door for a guest. "Load from a file" adds the workouts to Strong body and never adds the same workout twice (same date and title). Everything else stays as it is, and the app works the same with no plan loaded.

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
