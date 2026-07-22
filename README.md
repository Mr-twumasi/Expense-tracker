# Expense Tracker — Supabase Edition

A personal finance tracker with real accounts, multi-device sync, and
private per-user data via Supabase. Each user only ever sees their own
transactions, accounts, budgets, and goals (enforced by database-level
Row Level Security, not just app logic).

## 1. Create your Supabase project

1. Go to https://supabase.com and sign up (free tier is enough)
2. Create a new project
3. Once it's ready, go to **Project Settings > API** and copy:
   - Project URL
   - `anon` public key

## 2. Set up the database

1. In your Supabase project, go to **SQL Editor > New query**
2. Paste the entire contents of `supabase/schema.sql` from this project
3. Run it — this creates all 5 tables (accounts, transactions,
   recurring_templates, budgets, savings_goals) with Row Level Security
   already locked down so users can only see their own rows

## 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env` and paste in your Project URL and anon key from step 1:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 4. Run it locally

```bash
npm install
npm run dev
```

Go to `/register`, create an account, confirm the email Supabase sends
you (or disable email confirmation in **Authentication > Providers >
Email** in Supabase for faster local testing), then log in.

## 5. Deploy so others can use it

The frontend is a static Vite build, so any static host works. Vercel is
the easiest free option:

1. Push this project to a GitHub repo
2. Go to https://vercel.com, sign up, click **Add New > Project**, and
   import your repo
3. In the project's **Environment Variables** settings, add the same
   two variables from your `.env`:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy — Vercel auto-detects Vite and builds it correctly

Once deployed, anyone can go to your Vercel URL, sign up with their own
email, and get their own private data — fully separate from yours,
enforced by the RLS policies in `supabase/schema.sql`.

## What's built

- **Auth** — email/password sign up and login via Supabase Auth
- **Per-user data** — accounts, transactions, recurring templates,
  budgets, and savings goals are all scoped to `auth.uid()` at the
  database level (RLS), so this is safe for real multi-user use, not
  just multiple browser tabs
- **Accounts (wallets)** — Cash, Momo, Bank, etc., each with its own
  balance
- **Recurring transactions** — daily/weekly/monthly, auto-generates due
  occurrences on login
- **Filters + export** — filter by type/category/account/date range,
  export to CSV or PDF
- **Dashboard** — balance summary, spending donut, income/expense bar
  chart, account balances, recent transactions

## Notes / limitations

- New sign-ups get a confirmation email from Supabase by default before
  they can log in. You can turn this off in **Authentication >
  Providers > Email > Confirm email** for a smoother testing experience,
  though for a real public deployment you'd generally want to keep it on
- There's no admin view — if you ever need to see across all users (e.g. for
  support), that would need a separate service-role-key-based tool,
  never exposed to the frontend
- Forgot password is fully wired: **Login > Forgot password?** sends a
  reset email via Supabase, the link lands on `/reset-password` where
  the user sets a new password
