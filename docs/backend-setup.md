# Backend setup

A checklist for Beth, done once in the Supabase dashboard (supabase.com). About fifteen minutes. Supabase moves its menus now and then; if a label below isn't where this says, search the dashboard for it.

Two rules for the whole list:

- The **project URL** and the **anon key** (newer projects call it the **publishable key**) are public by design. They go in `src/config.js`.
- The **service role key** (or **secret key**) and the **database password** never go in the repo, in a chat, or in the app. You don't need either of them for this checklist.

## 1. Create the project

1. Sign up or sign in at supabase.com and choose **New project**.
2. Name it `tidepool`. Pick the region closest to you (West US).
3. Let it generate a database password and save it in your password manager. You won't need it day to day.
4. The free plan is enough. Wait for the project to finish setting up.

## 2. Add yourself, then close the door

The pool has one user. Create her, then stop anyone else from signing up.

1. **Authentication > Users > Add user > Create new user.** Enter your email, any long password (it is never used; sign-in is by code), and tick **Auto Confirm User**.
2. **Authentication > Sign In / Providers > Email.** Keep Email turned on. Set **Email OTP Length** to **6**. Leave **Email OTP Expiration** at 3600 seconds or less.
3. On the same settings page, turn **Allow new users to sign up** off.

## 3. Make the sign-in email a code, not a link

**Authentication > Emails > Templates > Magic Link.** Replace the message body with:

```html
<h2>Your Tidepool code</h2>
<p style="font-size: 40px; letter-spacing: 6px; font-weight: 700; margin: 24px 0;">{{ .Token }}</p>
<p>Type it into Tidepool. It works once.</p>
```

Set the subject to `Your Tidepool code`. With no link in the email, there is no magic link to tap: the code is the only way in.

The built-in email sender only allows a few emails an hour. That is plenty for one person signing in a few times a year. If a code doesn't arrive, wait a few minutes before asking for another.

## 4. Create the tables

1. Open **SQL Editor > New query**.
2. Paste all of `supabase/schema.sql` and press **Run**. It should end with "Success. No rows returned".
3. New query again: paste all of `supabase/seed-prompts.sql` and **Run**. If it says "Add your user first", go back to step 2.
4. Check: **Table Editor** shows `years`, `weeks`, `days`, `entries`, `prompts` and `answers`, each marked as having row-level security on, and `prompts` has rows.

Both files are safe to run again.

## 5. Tell the app where the pool is

1. **Project Settings > API** (or **API Keys**). Copy the **Project URL** and the **anon** / **publishable** key.
2. Give both to Claude Code to paste into `src/config.js`, or paste them between the quotes yourself. Only these two. If a key's name says `service_role` or `secret`, it's the wrong one.

## 6. Allow the site's address

**Authentication > URL Configuration.**

- **Site URL:** `https://designingdiscernment.github.io/tidepool/`
- **Redirect URLs:** add `https://designingdiscernment.github.io/tidepool/` and, for testing on the laptop, `http://127.0.0.1:5173/`

## Good to know

- **A free project pauses after about a week with no use.** Daily use keeps it awake. If it pauses, the app keeps saving on the device and says so in one line; open the dashboard and press **Restore** to wake it.
- **Deleting everything** from the app's data menu removes your entries, answers, days, weeks and year from the database for good. The prompt set stays.
