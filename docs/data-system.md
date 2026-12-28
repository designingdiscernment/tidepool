# Tidepool data system

How Beth's real 2027 is stored, synced between her iPhone and her laptop, and shown off without exposing it. It replaces the per-device `localStorage` setup in `docs/data-format.md`. Where the PRD and this file disagree on data, this file wins.

## Principles

1. **One private backend, many devices.** The iPhone home-screen app and the laptop read and write the same database. Each device keeps a local copy, so it works offline and syncs when it can.
2. **Beth stores plans, answers and what happened. The app works out the rest.** Looks, water, forecasts and the shoreline are computed on read and never saved.
3. **Words and dates only.** No stored or shown counts, scores, streaks or percentages.
4. **Append, don't overwrite.** Most writes add a dated row with an id. Merges are unions, and edits keep their history.
5. **Plans expire, they don't pile up.** A planned action that doesn't happen on its day leaves Today. It goes back to the next Sunday, never into a backlog.
6. **The demo is a separate world.** `?demo` runs on the sample year in memory, never signs in, and never touches the backend.

## Where things live

| Piece | Lives in | Notes |
| --- | --- | --- |
| The site and the demo | GitHub Pages (`designingdiscernment.github.io/tidepool`) | Public code only. Never real data, plans or backups |
| Beth's pool | Supabase: Postgres, Auth, row-level security | One project, one user. The anon key is public by design; row-level security is what protects the rows |
| The local copy | IndexedDB on each device | Everything Beth has, plus an outbox of unsynced writes |
| Backups | A JSON export Beth downloads | Same shape as the tables, for her own keeping |
| Week plans from the weekly reset | A JSON file loaded through the data menu | Written into the same tables, through the outbox |

### Why Supabase

It's Postgres with sign-in and per-row access rules, it works from a static site, and the free tier covers one person. Two caveats shape the design:

- **Free projects pause after about a week with no use.** Daily use keeps it awake. If it pauses, the app keeps saving locally and says so in one plain line.
- **Magic links open in Safari, not in the home-screen app.** So sign-in uses a six-digit email code that Beth types into the app. The session lasts for months on each device.

## Tables

Every table has `id uuid`, `user_id uuid` (defaults to `auth.uid()`), `created_at`, `updated_at`, `device text` and `deleted boolean`. Row-level security on every table: `user_id = auth.uid()` for select, insert and update. There's no hard delete from the app; delete-everything runs as one server function.

### `years`
The year layer.

| Column | Type | Holds |
| --- | --- | --- |
| `year` | int | 2027 |
| `word` | text | Inhabit |
| `pillars` | jsonb | Per pillar: `compass`, `rhythm` (the weekly rhythm in words), `prompt` (the weekly prompt), `touch` (`daily`, `when-it-happens` or `none`), `markers` (one per quarter: `id`, `q`, `t`) |
| `seasons` | jsonb | Planned rest: `id`, `from`, `to`, `t`, `rest` (pillars) |

### `weeks`
One row per Monday.

| Column | Type | Holds |
| --- | --- | --- |
| `week` | date | The Monday |
| `tide` | int | 0 low, 1 mid, 2 high |
| `anchor` | jsonb | The one main anchor: `t`, `s` (smallest version), `p` (pillar), `log` (dated lines), `dropped` (date or null), `carry` (times carried; never shown) |
| `focus` | text[] | The one to three pillars that deserve attention this week |
| `leave_out` | text | What Beth is deliberately leaving out, in her words |
| `plan` | jsonb | Date → up to three actions: `a` (activity id), `t`, `s`, `fixed` |
| `source` | text | `app` or `reset` (the weekly-reset file) |

### `days`

| Column | Type | Holds |
| --- | --- | --- |
| `day` | date | |
| `tide` | int | The day's energy, if set |
| `small` | bool | Small day: nothing fades |
| `extra` | jsonb | What has no column yet, such as `refill` (the wave filled the pool that day; not care) |

### `entries`
Everything that happened. Append-only.

| Column | Type | Holds |
| --- | --- | --- |
| `day` | date | |
| `pillar` | text | `lead`, `body`, `voice`, `wealth`, `play` or `home` |
| `kind` | text | `act` (an activity), `tend` (a gesture), `saved` (a line), `marker`, `carry`, `return` |
| `activity` | text | Activity id, for `act` |
| `text` | text | Words, where the kind has them |
| `extra` | text | `x` from version 1: a stage, a status, a quarter |

### `prompts`
The prompt set. Seeded from the PRD; editable later.

| Column | Type | Holds |
| --- | --- | --- |
| `key` | text | Stable key, like `wed.drifting` or `weekly.body` |
| `ritual` | text | `tide`, `sunday`, `wednesday`, `fullmoon`, `tideturn`, `return`, `weekly` |
| `pillar` | text | Null unless the prompt belongs to one pillar |
| `text` | text | The question |
| `helper` | text | One line under it |
| `chips` | jsonb | Quick answers, if any: `["On course", "Something slipped"]` |
| `order` | int | Position in its ritual |
| `active_from` | date | A reworded prompt is a new row; old answers keep pointing at the old one |

### `answers`
Beth's words, one row per prompt per ritual run.

| Column | Type | Holds |
| --- | --- | --- |
| `prompt_key` | text | Which prompt |
| `run` | text | The ritual run, like `wednesday:2027-01-06` or `fullmoon:2027-01-31` |
| `pillar` | text | For per-pillar prompts |
| `chip` | text | The quick answer picked, if any |
| `text` | text | What she typed or said |
| `via` | text | `typed`, `speech` (browser recognition), `keyboard` (iOS keyboard dictation, detected as a large insert) or `mixed` |
| `status` | text | `draft` while the ritual is open, `final` when she moves on |
| `edited_at` | timestamptz | Set when changed after `final` |
| `history` | jsonb | Earlier versions: `[{ text, at, device }]` |

A ritual run is finished when every prompt in it has a `final` answer or was skipped. Skips are stored as `final` with empty text and no chip, so "Pick up where you left off" knows where to start.

## Activities and daily touches

The six pillars don't all get daily taps. The activity list says which do.

| Pillar | Touch | Activities (ids) |
| --- | --- | --- |
| Strong body | `daily`: only on strength or body-support days | `strength`, `support` (back and joint work), `pilates` (booked, shown on its day, never required) |
| Quiet wealth | `none` | `money` (the weekly ritual), `pause` (paused before an impulse buy; optional, words only) |
| Leadership | `when-it-happens` | `move` (a deliberate career move), `trace` (advocated, decided, repaired, or chose not to overfunction) |
| My voice | `when-it-happens` | `write` (a writing block), `stage` (an idea moved a stage), `line` (a captured line or question) |
| Connection and play | `when-it-happens` | `absorb` (sport, outdoors or creative coding), `connect` (time with someone), `reach` (a reach-out) |
| Home and harbor | `none` | `step` (a move step), `settle` (after the move: one thing that makes it feel like home) |

The calm morning and Rue's walks are not activities. They're never shown, asked about or tracked.

## What the app works out

Pure functions in `src/derive.js`, run on the local copy.

| Function | Returns |
| --- | --- |
| `looks(date)` | Each pillar's look and since-when, plus the water. Pillars with touch `none` fade on a slower curve (half in about three weeks), so a quiet week doesn't read as neglect |
| `stack(date)` | Today's up-to-three planned actions, each with its smallest version on a low tide or Small day |
| `run(ritual, date)` | The prompts for this ritual run, in order. Sunday's weekly prompts include only the `focus` pillars. Each prompt comes with its answer if one exists |
| `forecast(date)` | Sentences with one lever each. Skips pillars in a season and pillars with touch `none` |
| `shoreline(year)` | One shard per pillar per week |
| `away(date)` | Days since the last check-in, if seven or more. Used to open the return prompt; never shown as a number |

## Sync

1. **Every write goes to IndexedDB first,** then into an outbox. The UI updates at once.
2. **The outbox flushes** to Supabase when online, on app focus, and every 20 seconds while open. Each write is an upsert by `id`, so a retry never doubles a row.
3. **Pulling:** on open and on focus, fetch rows with `updated_at` newer than the device's last pull. With the app open on both devices, a realtime subscription brings changes in live.
4. **Conflicts:**
   - Entries only append, so they can't conflict.
   - Answers: the later `updated_at` wins. The losing text goes into `history`, never lost.
   - Weeks, days and years: the later write wins per field.
5. **The save line** under each prompt reads from the outbox:
   - "Saved" (local and synced)
   - "Saved on this phone" (or "this laptop") while there are queued writes
   - "Couldn't reach the pool. Saved here, will try again." after three failed flushes

## Files

Files are still useful as doors in and out. All of them go through the outbox, so they sync like anything else.

| File | Marker | Does |
| --- | --- | --- |
| Backup | `"app": "tidepool", "version": 3` | Every table, as arrays. "Load" merges by id |
| Year-start | `"tidepool": "year"` | Writes the year row |
| Week plan | `"tidepool": "week-plan", "version": 3` | Writes one week: `tide`, `anchor`, `focus`, `leave_out`, `plan` |

Week plan version 3 (from the weekly-reset skill):

```json
{
  "tidepool": "week-plan",
  "version": 3,
  "week": "2027-01-04",
  "tide": "mid",
  "anchor": { "p": "voice", "t": "Publish the first 2027 post", "s": "Write one bad paragraph" },
  "focus": ["voice", "body", "home"],
  "leave_out": "No new side projects this week.",
  "days": {
    "2027-01-04": [ { "a": "strength", "t": "Strength A: lower body", "s": "Twenty minutes, back-safe" } ],
    "2027-01-07": [ { "a": "pilates", "fixed": true } ]
  }
}
```

Version 2 files (two anchors) still load. The first anchor becomes the anchor, and the second becomes a planned action on its pillar's next free day.

## Moving from the current site

On the first signed-in open of a device that has `tidepool.v1` or `tidepool.v2` in `localStorage`:

1. In the data menu, under "Manage my data", list what's there so Beth can read it before deciding.
2. Offer "Add to my pool" or "Discard". Adding merges by id, giving old entries new ids first.
3. Keep the old `localStorage` until Beth deletes it from the data menu.

## The demo

`?demo` loads `src/sample-2027.js` into the same local shape, in memory, with sync switched off. It has:
- A filled year
- One anchor and two to three focus pillars per week
- Answers for every ritual run: typed, spoken and skipped, so every prompt space shows a lived-in state

A small line in the data menu says "Sample year. Nothing here is saved." It must still match the reference frames on January 6.
