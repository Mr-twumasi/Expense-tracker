-- Run this in the Supabase SQL Editor (Project > SQL Editor > New query)
-- after creating your project. This creates all tables and locks each
-- one down with Row Level Security so a user can only ever read or
-- write their own rows.

-- ACCOUNTS (wallets)
create table accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  color text not null,
  created_at timestamptz default now()
);

alter table accounts enable row level security;

create policy "Users manage their own accounts"
  on accounts for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- TRANSACTIONS
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  account_id uuid references accounts(id) on delete cascade not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  category text not null,
  note text default '',
  date timestamptz not null,
  recurring_id uuid,
  created_at timestamptz default now()
);

alter table transactions enable row level security;

create policy "Users manage their own transactions"
  on transactions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- RECURRING TEMPLATES
create table recurring_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  account_id uuid references accounts(id) on delete cascade not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric not null,
  category text not null,
  note text default '',
  frequency text not null check (frequency in ('daily', 'weekly', 'monthly')),
  start_date timestamptz not null,
  end_date timestamptz,
  next_due_date timestamptz not null,
  active boolean default true,
  created_at timestamptz default now()
);

alter table recurring_templates enable row level security;

create policy "Users manage their own recurring templates"
  on recurring_templates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- BUDGETS (one row per user per category)
create table budgets (
  user_id uuid references auth.users(id) on delete cascade not null,
  category text not null,
  monthly_limit numeric not null default 0,
  primary key (user_id, category)
);

alter table budgets enable row level security;

create policy "Users manage their own budgets"
  on budgets for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- SAVINGS GOALS
create table savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  target_amount numeric not null,
  saved_amount numeric not null default 0,
  target_date timestamptz,
  created_at timestamptz default now()
);

alter table savings_goals enable row level security;

create policy "Users manage their own savings goals"
  on savings_goals for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
