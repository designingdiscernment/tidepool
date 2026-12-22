# Claude Code prompt: one backend, prompt spaces, and the planning patterns

Paste this into Claude Code in the `tidepool` repo. First copy `docs/data-system.md` and `docs/ux-patterns.md` into `docs/`, replacing any earlier versions.

---

Tidepool is about to hold Beth's real 2027, on her iPhone home screen and on her laptop, from one shared backend. The demo has to show every ritual and prompt working, without ever touching her data.

## Before you start

**Read first:**
- `docs/data-system.md` and `docs/ux-patterns.md`, in full
- `CLAUDE.md`
- The PRD sections "Pillars and what gets tracked", "Rituals", "Prompt spaces: type or speak" and "One backend, phone and laptop". The PRD is the Claude doc Beth keeps, so ask her to paste those sections into `docs/prd.md` if they're not there yet.

The two new files win for data and patterns. The design system in `docs/design-system/` still decides every look. The CLAUDE.md hard rules all stand: no counts, streaks or scores on screen, neglect is never sad, text holds still, and the pool canvas still matches `docs/reference/` after every phase.

**How to work:** one phase at a time. After each one:
- Take screenshots at 1440×900 and 390×844, saved to `docs/mockups/backend-prompts/`
- Commit
- Stop for review

**Never commit:** secrets, real plans or backups. The Supabase URL and anon key are public by design and can go in `src/config.js`. The service key never goes anywhere in the repo. Add `*.tidepool.json` to `.gitignore`.

## Phase 0: Beth sets up Supabase (you write the steps, she does them)

Write `docs/backend-setup.md`, a short checklist Beth can follow in the Supabase dashboard:
1. Create the project.
2. Turn on email sign-in with a six-digit code, and turn off magic links. Set the code email template to show the code large.
3. Run `supabase/schema.sql`. Write it in this phase: the tables from the data system, `updated_at` triggers, row-level security on every table with `user_id = auth.uid()`, and a `delete_everything()` function.
4. Paste the project URL and anon key into `src/config.js`.
5. Add the GitHub Pages address to the allowed redirect URLs.

Also write `supabase/seed-prompts.sql` with the prompt set from the PRD's Rituals and pillar tables.

## Phase 1: local-first store and sync

- Replace `localStorage` with IndexedDB (a small wrapper, no framework) holding the tables from the data system plus an outbox.
- Write `src/sync.js`:
  - Flush the outbox (upserts by id) on change, on focus, when back online, and every 20 seconds.
  - Pull rows newer than the device's last pull.
  - Subscribe to realtime while open.
  - Resolve conflicts as the data system says.
- The store's API for the rest of the app barely changes. `data.js` reads and writes the local copy, and sync runs beside it.
- Add the move from `tidepool.v1` and `tidepool.v2`.
- The demo loads the sample year into an in-memory copy with sync off.
- Test page or script:
  - Two simulated devices writing offline, then syncing. Nothing is lost, and an answer edited on both keeps both versions.
  - The outbox survives a reload.
  - A retried write doesn't double a row.

## Phase 2: sign in and the home-screen app

- **Sign in** (pattern 15): the email-code flow, from the data menu.
- **Save line** (pattern 12).
- **Home-screen app** (pattern 16): a manifest, icons, safe areas, resume handling, and the laptop shortcuts.
- Test on a real iPhone from the Home Screen:
  - Sign in once.
  - Close the app, reopen it, and check it's still signed in.
  - Turn on airplane mode, answer a prompt, turn the signal back on, and check the answer arrives on the laptop.

## Phase 3: prompt spaces and the speak button

- Build the **prompt space** (pattern 13) and the **speak button** (pattern 14) as one component, used by every ritual. Drafts save to `answers` as `draft`, and become `final` on Next or Skip.
- Make "Pick up where you left off" work across devices: start on the phone, finish on the laptop.
- Test speech in four places and write down what happens in `docs/backend-setup.md`:
  - Safari on the Mac
  - Chrome on the Mac
  - Safari on the iPhone
  - The iPhone home-screen app
- The fallback to the keyboard's mic must work wherever browser recognition doesn't.

## Phase 4: rituals rebuilt on prompts

Rewrite `src/rituals.js` so each ritual is a run of prompts from the `prompts` table:
- **Tide check:** energy, up to three taps, and one optional line.
- **Sunday:**
  - Last week read back, with no question.
  - Carry, shrink or let go the last anchor.
  - "What has to move this week for the week to feel worthwhile?", which becomes the one main anchor, plus its smallest version.
  - Which one to three pillars deserve attention.
  - What she's deliberately leaving out.
  - The weekly prompt of each focus pillar.
  - The plan (placement guard, pattern 3).
- **Wednesday:** what's moving, what's drifting (avoided, or too big), and one change before Sunday. The change offers reschedule, shrink, ask for help, make a direct ask, or drop it, and applies to the plan.
- **Full moon:** per pillar, what's becoming more true, what's in the way, and keep, shift or let go.
- **Tide turn:** per pillar, keep, re-scope, or rest on purpose.
- **Return:** "Let's keep it real. What slipped?"

Update the activity list to the one in the data system. The calm morning and Rue's walks don't appear anywhere.

## Phase 5: the demo shows it all

- Fill the sample year's answers for every ritual run: typed, spoken and skipped.
- From the time dial, any ritual opens in the demo with its prompts answerable. Answers there live in memory only.
- The demo's data menu reads "Sample year. Nothing here is saved." and links to the real pool.

## Phase 6: docs

- Rewrite `docs/data-format.md` as the backup format, version 3.
- Update the code map and "What's built" in `CLAUDE.md`.
- Write `docs/weekly-reset-handoff.md` for the weekly-reset skill:
  - It reads last week from a backup.
  - It writes week plan version 3: one anchor, focus pillars, leave-out, and at most three actions a day, each with a smallest version.
  - Pilates is marked `fixed`. No third carry.
