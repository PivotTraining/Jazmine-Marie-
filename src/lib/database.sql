-- OvercomeHER Circle Database Schema
-- Run this in your Supabase SQL editor to set up the database

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- Profiles (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text not null default '',
  avatar_url text,
  bio text,
  created_at timestamptz default now() not null
);

alter table public.profiles enable row level security;
-- Profiles hold email addresses, so a member can only read her own.
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Memberships
-- There is one membership and it opens everything, so a row here is all that
-- decides access. One row per member; the site updates it from Stripe.
create table public.memberships (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  stripe_subscription_id text,
  status text not null default 'active' check (status in ('active', 'canceled', 'past_due', 'trialing')),
  current_period_end timestamptz,
  created_at timestamptz default now() not null
);

alter table public.memberships enable row level security;
create policy "Users can view own membership" on public.memberships for select using (auth.uid() = user_id);
create policy "Service role can manage memberships" on public.memberships for all using (auth.role() = 'service_role');

-- The members' community (rooms, chat, posts, Zoom calls, library) has its own
-- file. Run supabase/community.sql after this one.

-- Speaking Inquiries
create table public.speaking_inquiries (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text not null,
  organization text not null default '',
  event_type text not null default '',
  date text not null default '',
  audience_size text not null default '',
  message text not null,
  created_at timestamptz default now() not null
);

alter table public.speaking_inquiries enable row level security;
create policy "Service role can manage inquiries" on public.speaking_inquiries for all using (auth.role() = 'service_role');

-- Quiz Submissions
create table public.quiz_submissions (
  id uuid default uuid_generate_v4() primary key,
  first_name text not null,
  email text not null,
  result text not null,
  answers jsonb not null default '[]',
  scores jsonb not null default '{}',
  source text not null default '',
  created_at timestamptz default now() not null
);

alter table public.quiz_submissions enable row level security;
create policy "Service role can manage quiz submissions" on public.quiz_submissions for all using (auth.role() = 'service_role');

-- Contact Messages
create table public.contact_messages (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  email text not null,
  subject text not null default '',
  message text not null,
  created_at timestamptz default now() not null
);

alter table public.contact_messages enable row level security;
create policy "Service role can manage contact messages" on public.contact_messages for all using (auth.role() = 'service_role');

-- Newsletter Subscribers
create table public.newsletter_subscribers (
  id uuid default uuid_generate_v4() primary key,
  email text unique not null,
  subscribed_at timestamptz default now() not null,
  unsubscribed_at timestamptz
);

alter table public.newsletter_subscribers enable row level security;
create policy "Service role can manage newsletter" on public.newsletter_subscribers for all using (auth.role() = 'service_role');

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Access
-- The site reads and writes every table from the server with the service role,
-- after it has checked that she is a member. The browser only signs people in,
-- so the public keys get no table access. Newer Supabase projects give the
-- service role nothing by default, which is why it is granted here.
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'memberships', 'speaking_inquiries', 'quiz_submissions', 'contact_messages',
    'newsletter_subscribers'
  ] loop
    execute format('revoke all on table public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on table public.%I to service_role', t);
  end loop;
end $$;
