-- For the test copy only: the two tables from src/lib/database.sql that the
-- community reads. Keep the columns the same as that file.
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text not null default ''
);
create table public.memberships (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  stripe_subscription_id text,
  status text not null default 'active' check (status in ('active', 'canceled', 'past_due', 'trialing')),
  current_period_end timestamptz,
  created_at timestamptz default now() not null
);
revoke all on public.profiles, public.memberships from anon, authenticated;
