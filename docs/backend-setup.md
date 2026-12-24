# Backend setup

A checklist for Beth, done once in the Supabase dashboard (supabase.com). About fifteen minutes. Supabase moves its menus now and then; if a label below isn't where this says, search the dashboard for it.

Two rules for the whole list:

- The **project URL** and the **anon key** (newer projects call it the **publishable key**) are public by design. They go in `src/config.js`.
- The **service role key** (or **secret key**), the **database password** and the **Gmail app password** from step 3 never go in the repo, in a chat, or in the app.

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

On the free plan Supabase locks its email templates until it sends mail through your own account ("Set up custom SMTP to edit templates"). So this step has two parts: let Supabase send through your Gmail, then change the email to show the code.

### 3a. Make a Gmail app password

An app password is a separate 16-letter password that lets one service send mail as you. It is not your Google password, and you can delete it at any time.

1. Go to `myaccount.google.com/apppasswords`, signed in to the Gmail account you used in step 2. If Google says the page isn't available, turn on **2-Step Verification** first (Google Account > Security), then come back.
2. Name it `Tidepool` and press **Create**.
3. Google shows 16 letters once. Leave that window open for the next part. Don't paste it into a chat, a note or the repo.

### 3b. Point Supabase at Gmail

**Authentication > Emails > SMTP Settings.** Turn on **Enable custom SMTP** and fill in:

| Field | Value |
| --- | --- |
| Sender email address | your Gmail address |
| Sender name | `Tidepool` |
| Host | `smtp.gmail.com` |
| Port number | `465` |
| Username | your Gmail address |
| Password | the 16 letters from 3a, without spaces |

Press **Save changes**. If a later test email doesn't arrive, change the port to `587` and save again.

### 3c. Change the email to a code

**Authentication > Emails > Templates > Magic link or OTP.** It can be edited now.

- **Subject:** `Your Tidepool code`
- **Body:** switch to **Source** and replace everything with:

```html
<h2>Your Tidepool code</h2>
<p style="font-size: 40px; letter-spacing: 6px; font-weight: 700; margin: 24px 0;">{{ .Token }}</p>
<p>Type it into Tidepool. It works once.</p>
```

Save. With no link in the email, there is no magic link to tap: the code is the only way in.

The first real test is the first sign-in from the app. The email will arrive from your own address, so it may land in Sent as well as the inbox.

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

## 7. Sign in, and put it on your phone

1. Open the site, press **⋯** in the nav bar, then **Open my pool**. Enter your email, press **Send a code**, and type the six digits from the email.
2. On the iPhone, open the site in Safari, press **Share**, then **Add to Home Screen**. Open Tidepool from the Home Screen and sign in there once as well; the home-screen app keeps its own sign-in, separate from Safari's.

## Good to know

- **A free project pauses after about a week with no use.** Daily use keeps it awake. If it pauses, the app keeps saving on the device and says so in one line; open the dashboard and press **Restore** to wake it.
- **Deleting everything** from the app's data menu removes your entries, answers, days, weeks and year from the database for good. The prompt set stays.
