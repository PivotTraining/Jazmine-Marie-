-- OvercomeHER members' community
-- Run this AFTER src/lib/database.sql, in the same Supabase project.
--
-- How access works
--   * Reading: row level security. A row is only returned to a signed-in woman
--     whose Stripe membership is active or in its trial, and who is not blocked.
--   * Writing: nobody can write to these tables directly. Every change goes
--     through one of the community_* functions below, and each one checks first.
-- So the pages can have a bug and the database still says no.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

-- Emails that become admins the first time they sign in with a confirmed email.
-- Add yours in the Supabase SQL editor:
--   insert into public.community_admin_emails (email) values ('you@example.com');
create table public.community_admin_emails (
  email text primary key check (email = lower(email)),
  added_at timestamptz not null default now()
);

create table public.community_members (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  bio text not null default '' check (char_length(bio) <= 500),
  role text not null default 'member' check (role in ('member', 'admin')),
  joined_at timestamptz not null default now(),
  guidelines_at timestamptz,
  takes_messages boolean not null default true,
  blocked_at timestamptz,
  blocked_reason text not null default ''
);

create table public.community_rooms (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name text not null check (char_length(name) between 1 and 60),
  description text not null default '' check (char_length(description) <= 300),
  kind text not null default 'posts'
    check (kind in ('posts', 'chat', 'announcements', 'theme', 'book', 'devotional', 'library')),
  emoji text not null default '' check (char_length(emoji) <= 16),
  group_name text not null default 'General Community' check (char_length(group_name) between 1 and 60),
  admins_only boolean not null default false, -- only admins start posts here
  sort_order int not null default 100,
  hidden_at timestamptz,
  chat_version bigint not null default 0
);

create table public.community_events (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 140),
  description text not null default '' check (char_length(description) <= 4000),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  zoom_url text not null default '' check (zoom_url = '' or zoom_url ~ '^https://[^\s]+$'),
  recording_url text not null default '' check (recording_url = '' or recording_url ~ '^https://[^\s]+$'),
  cancelled_at timestamptz,
  created_by uuid references public.community_members (user_id) on delete set null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index community_events_starts_idx on public.community_events (starts_at);

create table public.community_event_rsvps (
  event_id bigint not null references public.community_events (id) on delete cascade,
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index community_event_rsvps_user_idx on public.community_event_rsvps (user_id);

create table public.community_posts (
  id bigint generated always as identity primary key,
  room_id bigint not null references public.community_rooms (id) on delete cascade,
  author_id uuid not null references public.community_members (user_id) on delete cascade,
  title text not null default '' check (char_length(title) <= 140),
  body text not null check (char_length(body) between 1 and 10000),
  event_id bigint references public.community_events (id) on delete set null,
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  removed_at timestamptz,
  removed_by uuid
);
create index community_posts_room_idx on public.community_posts (room_id, pinned desc, created_at desc);
create index community_posts_author_idx on public.community_posts (author_id);
create index community_posts_event_idx on public.community_posts (event_id);

create table public.community_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.community_posts (id) on delete cascade,
  author_id uuid not null references public.community_members (user_id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by uuid
);
create index community_comments_post_idx on public.community_comments (post_id, created_at);
create index community_comments_author_idx on public.community_comments (author_id);

create table public.community_messages (
  id bigint generated always as identity primary key,
  room_id bigint not null references public.community_rooms (id) on delete cascade,
  author_id uuid not null references public.community_members (user_id) on delete cascade,
  reply_to bigint references public.community_messages (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by uuid
);
create index community_messages_room_idx on public.community_messages (room_id, id desc);
create index community_messages_author_idx on public.community_messages (author_id, created_at desc);
create index community_messages_reply_idx on public.community_messages (reply_to);

create table public.community_hearts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  post_id bigint references public.community_posts (id) on delete cascade,
  message_id bigint references public.community_messages (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (num_nonnulls(post_id, message_id) = 1),
  unique (post_id, user_id),
  unique (message_id, user_id)
);
create index community_hearts_user_idx on public.community_hearts (user_id);

-- One healing theme and one book per month. Set next month early: members only
-- see a month once it has started (Eastern time), so it changes over by itself.
create table public.community_themes (
  month date primary key check (extract(day from month) = 1),
  title text not null check (char_length(title) between 1 and 120),
  intro text not null default '' check (char_length(intro) <= 4000),
  scripture text not null default '' check (char_length(scripture) <= 1000),
  questions text not null default '' check (char_length(questions) <= 2000)
);

create table public.community_books (
  month date primary key check (extract(day from month) = 1),
  title text not null check (char_length(title) between 1 and 200),
  author text not null default '' check (char_length(author) <= 200),
  note text not null default '' check (char_length(note) <= 4000),
  reading_plan text not null default '' check (char_length(reading_plan) <= 4000),
  link text not null default '' check (link = '' or link ~ '^https://[^\s]+$')
);

-- The Word + The Work: one topic that runs for a few weeks, in parts.
create table public.community_topics (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 140),
  summary text not null default '' check (char_length(summary) <= 2000),
  starts_on date not null,
  ends_on date not null,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index community_topics_dates_idx on public.community_topics (starts_on desc);

create table public.community_topic_parts (
  id bigint generated always as identity primary key,
  topic_id bigint not null references public.community_topics (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  opens_on date not null,
  scripture_ref text not null default '' check (char_length(scripture_ref) <= 120),
  scripture_text text not null default '' check (char_length(scripture_text) <= 3000),
  the_word text not null default '' check (char_length(the_word) <= 12000),
  the_work text not null default '' check (char_length(the_work) <= 12000),
  practice text not null default '' check (char_length(practice) <= 4000),
  journal text not null default '' check (char_length(journal) <= 2000),
  sources text not null default '' check (char_length(sources) <= 3000)
);
create index community_topic_parts_topic_idx on public.community_topic_parts (topic_id, opens_on, id);

create table public.community_resources (
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 200),
  description text not null default '' check (char_length(description) <= 1000),
  kind text not null default 'link' check (kind in ('video', 'audio', 'worksheet', 'link')),
  url text not null check (url ~ '^https://[^\s]+$'),
  created_at timestamptz not null default now()
);

create table public.community_reads (
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  room_id bigint not null references public.community_rooms (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, room_id)
);
create index community_reads_room_idx on public.community_reads (room_id);

-- A member can hide another member's posts from her own view. Private to her.
create table public.community_hidden_members (
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  hidden_id uuid not null references public.community_members (user_id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, hidden_id),
  check (user_id <> hidden_id)
);
create index community_hidden_members_hidden_idx on public.community_hidden_members (hidden_id);

create table public.community_bookmarks (
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  post_id bigint not null references public.community_posts (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);
create index community_bookmarks_post_idx on public.community_bookmarks (post_id);

-- What shows under the bell.
create table public.community_notices (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.community_members (user_id) on delete cascade,
  actor_id uuid references public.community_members (user_id) on delete cascade,
  kind text not null check (kind in ('comment', 'heart', 'reply', 'announcement')),
  post_id bigint references public.community_posts (id) on delete cascade,
  message_id bigint references public.community_messages (id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index community_notices_user_idx on public.community_notices (user_id, id desc);
create index community_notices_post_idx on public.community_notices (post_id);
create index community_notices_message_idx on public.community_notices (message_id);
create index community_notices_actor_idx on public.community_notices (actor_id);

-- Private messages between two members. Only the two of them can read these.
-- An admin sees one only when a member reports it, and then only that message.
create table public.community_threads (
  id bigint generated always as identity primary key,
  first_id uuid not null references public.community_members (user_id) on delete cascade,
  second_id uuid not null references public.community_members (user_id) on delete cascade,
  first_read_at timestamptz not null default now(),
  second_read_at timestamptz not null default now(),
  started_by uuid not null,
  last_at timestamptz not null default now(),
  version bigint not null default 0,
  created_at timestamptz not null default now(),
  unique (first_id, second_id),
  check (first_id < second_id)
);
create index community_threads_second_idx on public.community_threads (second_id);

create table public.community_dms (
  id bigint generated always as identity primary key,
  thread_id bigint not null references public.community_threads (id) on delete cascade,
  author_id uuid not null references public.community_members (user_id) on delete cascade,
  reply_to bigint references public.community_dms (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by uuid
);
create index community_dms_thread_idx on public.community_dms (thread_id, id desc);
create index community_dms_author_idx on public.community_dms (author_id, created_at desc);
create index community_dms_reply_idx on public.community_dms (reply_to);

create table public.community_reports (
  id bigint generated always as identity primary key,
  reporter_id uuid references public.community_members (user_id) on delete set null,
  target_kind text not null check (target_kind in ('post', 'comment', 'message', 'dm')),
  target_id bigint not null,
  target_author uuid references public.community_members (user_id) on delete set null,
  snapshot text not null default '',
  reason text not null check (reason in ('unkind', 'private', 'unsafe', 'spam', 'other')),
  note text not null default '' check (char_length(note) <= 1000),
  created_at timestamptz not null default now(),
  resolved_at timestamptz,
  resolved_by uuid,
  outcome text not null default ''
);
create unique index community_reports_once_idx
  on public.community_reports (reporter_id, target_kind, target_id) where resolved_at is null;
create index community_reports_open_idx on public.community_reports (created_at) where resolved_at is null;
create index community_reports_author_idx on public.community_reports (target_author);

create table public.community_mod_log (
  id bigint generated always as identity primary key,
  admin_id uuid references public.community_members (user_id) on delete set null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index community_mod_log_admin_idx on public.community_mod_log (admin_id);

-- ---------------------------------------------------------------------------
-- Who is allowed in
-- ---------------------------------------------------------------------------

-- Reads the same memberships table the Stripe webhook keeps up to date.
-- The three days cover a renewal notice from Stripe that arrives late.
create or replace function private.has_paid(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
    where m.user_id = p_user
      and m.status in ('active', 'trialing')
      and (m.current_period_end is null or m.current_period_end > now() - interval '3 days')
  );
$$;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_members c
    where c.user_id = auth.uid() and c.role = 'admin' and c.blocked_at is null
  );
$$;

create or replace function private.can_enter()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.community_members c
    where c.user_id = auth.uid()
      and c.blocked_at is null
      and (c.role = 'admin' or private.has_paid(c.user_id))
  );
$$;

create or replace function private.today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'America/New_York')::date;
$$;

-- Stops the call unless she may write: allowed in, and has agreed to the guidelines.
create or replace function private.need_member()
returns uuid language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'signed_out'; end if;
  if not private.can_enter() then raise exception 'no_access'; end if;
  if not exists (select 1 from public.community_members c
                 where c.user_id = auth.uid() and c.guidelines_at is not null) then
    raise exception 'guidelines';
  end if;
  return auth.uid();
end;
$$;

create or replace function private.need_admin()
returns uuid language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'admin_only'; end if;
  return auth.uid();
end;
$$;

create or replace function private.log(p_action text, p_detail text)
returns void language sql security definer set search_path = '' as $$
  insert into public.community_mod_log (admin_id, action, detail)
  values (auth.uid(), p_action, left(p_detail, 500));
$$;

create or replace function private.hidden_from_me(p_author uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_hidden_members h
                 where h.user_id = auth.uid() and h.hidden_id = p_author);
$$;

-- She can message someone who is in the community, takes messages, and hasn't
-- hidden her. She can always write to an admin, and an admin can always write to her.
create or replace function private.can_message(p_to uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.can_enter() and p_to <> auth.uid() and exists (
    select 1 from public.community_members c
    where c.user_id = p_to and c.blocked_at is null
      and (c.role = 'admin' or private.has_paid(c.user_id))
      and (c.role = 'admin' or private.is_admin() or (c.takes_messages and not exists (
        select 1 from public.community_hidden_members h where h.user_id = p_to and h.hidden_id = auth.uid()))));
$$;

-- Puts something under her bell, unless it's about herself or someone she hid.
create or replace function private.notify(p_user uuid, p_kind text, p_post bigint, p_message bigint)
returns void language sql security definer set search_path = '' as $$
  insert into public.community_notices (user_id, actor_id, kind, post_id, message_id)
  select p_user, auth.uid(), p_kind, p_post, p_message
  where p_user is not null and p_user <> auth.uid()
    and not exists (select 1 from public.community_hidden_members h where h.user_id = p_user and h.hidden_id = auth.uid())
    and not (p_kind = 'heart' and exists (select 1 from public.community_notices n
      where n.user_id = p_user and n.actor_id = auth.uid() and n.kind = 'heart' and n.post_id is not distinct from p_post));
$$;

-- News goes under everybody's bell.
create or replace function private.announce(p_post bigint)
returns void language sql security definer set search_path = '' as $$
  insert into public.community_notices (user_id, actor_id, kind, post_id)
  select c.user_id, auth.uid(), 'announcement', p_post from public.community_members c
  where c.user_id <> auth.uid() and c.blocked_at is null;
$$;

-- Someone who left or was blocked doesn't come up in search.
create or replace function private.still_here(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.community_members c
    where c.user_id = p_user and c.blocked_at is null and (c.role = 'admin' or private.has_paid(c.user_id)));
$$;

revoke all on all functions in schema private from public;
grant execute on function private.can_enter(), private.is_admin(), private.today(), private.still_here(uuid),
  private.hidden_from_me(uuid), private.can_message(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security (reading)
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'community_admin_emails', 'community_members', 'community_rooms', 'community_events',
    'community_event_rsvps', 'community_posts', 'community_comments', 'community_messages',
    'community_hearts', 'community_themes', 'community_books', 'community_topics',
    'community_topic_parts', 'community_resources', 'community_reads',
    'community_hidden_members', 'community_bookmarks', 'community_notices', 'community_threads',
    'community_dms', 'community_reports', 'community_mod_log']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to service_role', t);
  end loop;
end $$;

grant select on public.community_rooms, public.community_events, public.community_event_rsvps,
  public.community_posts, public.community_comments, public.community_messages,
  public.community_hearts, public.community_themes, public.community_books,
  public.community_topics, public.community_topic_parts, public.community_resources,
  public.community_reads, public.community_hidden_members, public.community_bookmarks,
  public.community_notices, public.community_threads, public.community_dms, public.community_reports,
  public.community_mod_log, public.community_admin_emails to authenticated;
-- Whether someone is blocked, and why, is never readable by other members.
grant select (user_id, display_name, bio, role, joined_at) on public.community_members to authenticated;

create policy "Members see members" on public.community_members for select to authenticated
  using ((select private.can_enter()));
create policy "Members see open rooms" on public.community_rooms for select to authenticated
  using ((select private.can_enter()) and (hidden_at is null or (select private.is_admin())));
create policy "Members see events" on public.community_events for select to authenticated
  using ((select private.can_enter()));
create policy "Members see own RSVP, admins see all" on public.community_event_rsvps for select to authenticated
  using ((select private.can_enter()) and (user_id = (select auth.uid()) or (select private.is_admin())));
create policy "Members see posts" on public.community_posts for select to authenticated
  using ((select private.can_enter()) and (removed_at is null or (select private.is_admin()))
    and exists (select 1 from public.community_rooms r where r.id = room_id));
create policy "Members see comments" on public.community_comments for select to authenticated
  using ((select private.can_enter()) and (removed_at is null or (select private.is_admin()))
    and exists (select 1 from public.community_posts p where p.id = post_id));
create policy "Members see chat" on public.community_messages for select to authenticated
  using ((select private.can_enter()) and (removed_at is null or (select private.is_admin()))
    and exists (select 1 from public.community_rooms r where r.id = room_id));
create policy "Members see hearts" on public.community_hearts for select to authenticated
  using ((select private.can_enter()));
create policy "Members see started months" on public.community_themes for select to authenticated
  using ((select private.can_enter()) and (month <= private.today() or (select private.is_admin())));
create policy "Members see started books" on public.community_books for select to authenticated
  using ((select private.can_enter()) and (month <= private.today() or (select private.is_admin())));
create policy "Members see open topics" on public.community_topics for select to authenticated
  using ((select private.can_enter()) and ((published and starts_on <= private.today()) or (select private.is_admin())));
create policy "Members see open parts" on public.community_topic_parts for select to authenticated
  using ((select private.can_enter()) and (opens_on <= private.today() or (select private.is_admin()))
    and exists (select 1 from public.community_topics t where t.id = topic_id));
create policy "Members see library" on public.community_resources for select to authenticated
  using ((select private.can_enter()));
create policy "Own read marks" on public.community_reads for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Own hidden list" on public.community_hidden_members for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Own bookmarks" on public.community_bookmarks for select to authenticated
  using (user_id = (select auth.uid()) and (select private.can_enter()));
create policy "Own notices" on public.community_notices for select to authenticated
  using (user_id = (select auth.uid()) and (select private.can_enter()));
create policy "Own conversations" on public.community_threads for select to authenticated
  using ((select private.can_enter()) and (select auth.uid()) in (first_id, second_id));
create policy "Own private messages" on public.community_dms for select to authenticated
  using ((select private.can_enter()) and removed_at is null
    and exists (select 1 from public.community_threads t where t.id = thread_id));
create policy "Admins see reports" on public.community_reports for select to authenticated
  using ((select private.is_admin()));
create policy "Admins see log" on public.community_mod_log for select to authenticated
  using ((select private.is_admin()));
create policy "Admins see admin emails" on public.community_admin_emails for select to authenticated
  using ((select private.is_admin()));

-- ---------------------------------------------------------------------------
-- Coming in
-- ---------------------------------------------------------------------------

-- Called on every page. Says whether she can come in, and why not if she can't.
create or replace function public.community_enter()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_email text;
  v_confirmed boolean;
  v_name text;
  v_admin boolean := false;
  m public.community_members;
begin
  if v_uid is null then return jsonb_build_object('state', 'signed_out'); end if;

  select lower(u.email), u.email_confirmed_at is not null into v_email, v_confirmed
  from auth.users u where u.id = v_uid;
  if not found then return jsonb_build_object('state', 'signed_out'); end if;

  select * into m from public.community_members where user_id = v_uid;
  if m.blocked_at is not null then return jsonb_build_object('state', 'blocked'); end if;

  v_admin := coalesce(m.role = 'admin', false) or (v_confirmed and exists (
    select 1 from public.community_admin_emails a where a.email = v_email));

  if not v_admin and not private.has_paid(v_uid) then
    return jsonb_build_object('state', case when exists (
      select 1 from public.memberships x where x.user_id = v_uid) then 'lapsed' else 'unpaid' end);
  end if;

  if m.user_id is null then
    select nullif(trim(p.full_name), '') into v_name from public.profiles p where p.id = v_uid;
    insert into public.community_members (user_id, display_name, role)
    values (v_uid, left(coalesce(v_name, 'New member'), 60), case when v_admin then 'admin' else 'member' end)
    on conflict (user_id) do nothing;
    select * into m from public.community_members where user_id = v_uid;
  elsif v_admin and m.role <> 'admin' then
    update public.community_members set role = 'admin' where user_id = v_uid returning * into m;
  end if;

  return jsonb_build_object(
    'state', case when m.guidelines_at is null then 'guidelines' else 'ok' end,
    'me', jsonb_build_object('id', m.user_id, 'name', m.display_name, 'bio', m.bio,
      'isAdmin', m.role = 'admin', 'joinedAt', m.joined_at, 'takesMessages', m.takes_messages));
end;
$$;

create or replace function public.community_accept_guidelines()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_enter() then raise exception 'no_access'; end if;
  update public.community_members set guidelines_at = coalesce(guidelines_at, now()) where user_id = auth.uid();
end;
$$;

create or replace function public.community_update_me(p_name text, p_bio text, p_takes_messages boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member();
begin
  if char_length(trim(coalesce(p_name, ''))) = 0 then raise exception 'empty'; end if;
  update public.community_members set display_name = left(trim(p_name), 60), bio = left(trim(coalesce(p_bio, '')), 500),
    takes_messages = coalesce(p_takes_messages, true)
  where user_id = v_me;
end;
$$;

-- ---------------------------------------------------------------------------
-- Reading (these run as the member, so the rules above apply)
-- ---------------------------------------------------------------------------

create or replace function private.author_json(p_user uuid)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', c.user_id, 'name', c.display_name, 'isAdmin', c.role = 'admin')
  from public.community_members c where c.user_id = p_user;
$$;

create or replace function private.event_json(e public.community_events)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', e.id, 'title', e.title, 'description', e.description,
    'startsAt', e.starts_at, 'endsAt', e.ends_at, 'zoomUrl', e.zoom_url,
    'recordingUrl', e.recording_url, 'cancelled', e.cancelled_at is not null,
    'going', exists (select 1 from public.community_event_rsvps r where r.event_id = e.id and r.user_id = auth.uid()),
    'goingCount', case when private.is_admin() then
      (select count(*) from public.community_event_rsvps r where r.event_id = e.id) end);
$$;

create or replace function private.post_json(p public.community_posts)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', p.id, 'title', p.title, 'body', p.body, 'pinned', p.pinned,
    'createdAt', p.created_at, 'edited', p.edited_at is not null, 'removed', p.removed_at is not null,
    'mine', p.author_id = auth.uid(), 'author', private.author_json(p.author_id),
    'room', (select jsonb_build_object('slug', r.slug, 'name', r.name, 'kind', r.kind, 'emoji', r.emoji)
             from public.community_rooms r where r.id = p.room_id),
    'hearts', (select count(*) from public.community_hearts h where h.post_id = p.id),
    'hearted', exists (select 1 from public.community_hearts h where h.post_id = p.id and h.user_id = auth.uid()),
    'saved', exists (select 1 from public.community_bookmarks b where b.post_id = p.id and b.user_id = auth.uid()),
    'comments', (select count(*) from public.community_comments c where c.post_id = p.id and c.removed_at is null),
    'event', (select private.event_json(e) from public.community_events e where e.id = p.event_id));
$$;

create or replace function private.message_json(m public.community_messages)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'body', m.body, 'createdAt', m.created_at,
    'mine', m.author_id = auth.uid(), 'author', private.author_json(m.author_id),
    'hearts', (select count(*) from public.community_hearts h where h.message_id = m.id),
    'hearted', exists (select 1 from public.community_hearts h where h.message_id = m.id and h.user_id = auth.uid()),
    'replyTo', (select jsonb_build_object('id', q.id, 'name', private.author_json(q.author_id) ->> 'name', 'body', left(q.body, 140))
                from public.community_messages q
                where q.id = m.reply_to and q.removed_at is null and not private.hidden_from_me(q.author_id)));
$$;

grant execute on function private.author_json(uuid), private.event_json(public.community_events),
  private.post_json(public.community_posts), private.message_json(public.community_messages) to authenticated;

-- The left-hand list of rooms, with what's new since she last looked.
create or replace function public.community_shell()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'rooms', coalesce((
      select jsonb_agg(jsonb_build_object('slug', r.slug, 'name', r.name, 'description', r.description,
        'kind', r.kind, 'emoji', r.emoji, 'group', r.group_name, 'adminsOnly', r.admins_only, 'unread', u.n) order by r.sort_order, r.id)
      from public.community_rooms r
      cross join lateral (
        select coalesce((select d.read_at from public.community_reads d where d.room_id = r.id and d.user_id = auth.uid()),
                        (select c.joined_at from public.community_members c where c.user_id = auth.uid())) as since) s
      cross join lateral (
        select least(99, case when r.kind = 'chat' then
          (select count(*) from (select 1 from public.community_messages m where m.room_id = r.id
             and m.created_at > s.since and m.author_id <> auth.uid() and m.removed_at is null limit 99) x)
        else
          (select count(*) from (select 1 from public.community_posts p where p.room_id = r.id
             and p.created_at > s.since and p.author_id <> auth.uid() and p.removed_at is null limit 99) x)
        end)::int as n) u
      where r.hidden_at is null), '[]'::jsonb),
    'notices', (select count(*) from (select 1 from public.community_notices n
      where n.user_id = auth.uid() and n.read_at is null limit 99) x),
    'messages', (select count(*) from public.community_threads t where exists (
      select 1 from public.community_dms d where d.thread_id = t.id and d.author_id <> auth.uid()
        and d.created_at > case when t.first_id = auth.uid() then t.first_read_at else t.second_read_at end)
      and not private.hidden_from_me(case when t.first_id = auth.uid() then t.second_id else t.first_id end)),
    'openReports', case when private.is_admin() then
      (select count(*) from public.community_reports where resolved_at is null) else 0 end);
$$;

create or replace function public.community_feed(p_slug text, p_before timestamptz default null)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with r as (select * from public.community_rooms where slug = p_slug and hidden_at is null),
  visible as (
    select p as row, p.pinned, p.created_at from public.community_posts p join r on r.id = p.room_id
    where p.removed_at is null and not private.hidden_from_me(p.author_id)
  ),
  page as (
    select * from visible where not pinned and (p_before is null or created_at < p_before)
    order by created_at desc limit 21
  )
  select jsonb_build_object(
    'pinned', case when p_before is null then coalesce((select jsonb_agg(private.post_json(v.row) order by v.created_at desc)
      from visible v where v.pinned), '[]'::jsonb) else '[]'::jsonb end,
    'posts', coalesce((select jsonb_agg(private.post_json(x.row) order by x.created_at desc)
      from (select * from page order by created_at desc limit 20) x), '[]'::jsonb),
    'more', (select count(*) > 20 from page));
$$;

-- The Feed: every room's posts together. Popular looks at the last 30 days.
create or replace function public.community_home_feed(p_popular boolean default false, p_before timestamptz default null)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with visible as (
    select p as row, p.created_at,
      case when p_popular then (select count(*) from public.community_hearts h where h.post_id = p.id)
        + 2 * (select count(*) from public.community_comments c where c.post_id = p.id and c.removed_at is null) else 0 end as score
    from public.community_posts p
    join public.community_rooms r on r.id = p.room_id
    where p.removed_at is null and r.hidden_at is null and not private.hidden_from_me(p.author_id)
      and (p_before is null or p.created_at < p_before)
      and (not p_popular or p.created_at > now() - interval '30 days')
  ),
  page as (select * from visible order by score desc, created_at desc limit 21)
  select jsonb_build_object('pinned', '[]'::jsonb,
    'posts', coalesce((select jsonb_agg(private.post_json(x.row) order by x.score desc, x.created_at desc)
      from (select * from page order by score desc, created_at desc limit 20) x), '[]'::jsonb),
    'more', not p_popular and (select count(*) > 20 from page));
$$;

create or replace function public.community_saved()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(private.post_json(p) order by b.created_at desc), '[]'::jsonb)
  from public.community_bookmarks b join public.community_posts p on p.id = b.post_id
  where b.user_id = auth.uid() and p.removed_at is null and not private.hidden_from_me(p.author_id);
$$;

create or replace function public.community_notice_list()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'kind', n.kind, 'createdAt', n.created_at, 'unread', n.read_at is null,
    'actor', private.author_json(n.actor_id), 'postId', n.post_id,
    'text', coalesce((select left(coalesce(nullif(p.title, ''), p.body), 120) from public.community_posts p where p.id = n.post_id),
                     (select left(m.body, 120) from public.community_messages m where m.id = n.message_id), ''),
    'room', (select r.slug from public.community_messages m join public.community_rooms r on r.id = m.room_id where m.id = n.message_id))
    order by n.id desc), '[]'::jsonb)
  from (select * from public.community_notices x where x.user_id = auth.uid()
          and (x.post_id is null or exists (select 1 from public.community_posts p where p.id = x.post_id and p.removed_at is null))
          and (x.message_id is null or exists (select 1 from public.community_messages m where m.id = x.message_id and m.removed_at is null))
        order by x.id desc limit 50) n;
$$;

create or replace function public.community_person(p_user uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('id', c.user_id, 'name', c.display_name, 'isAdmin', c.role = 'admin', 'bio', c.bio, 'joinedAt', c.joined_at,
    'me', c.user_id = auth.uid(), 'hidden', private.hidden_from_me(c.user_id), 'canMessage', private.can_message(c.user_id),
    'posts', coalesce((select jsonb_agg(private.post_json(p) order by p.created_at desc)
      from (select * from public.community_posts q where q.author_id = c.user_id and q.removed_at is null order by q.created_at desc limit 10) p), '[]'::jsonb))
  from public.community_members c where c.user_id = p_user;
$$;

create or replace function public.community_search(p_query text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with q as (select '%' || replace(replace(replace(left(trim(p_query), 100), '\', '\\'), '%', '\%'), '_', '\_') || '%' as term,
                    char_length(trim(p_query)) >= 2 as ok)
  select jsonb_build_object(
    'posts', coalesce((select jsonb_agg(private.post_json(p) order by p.created_at desc) from (
      select x.* from public.community_posts x, q where q.ok and x.removed_at is null and not private.hidden_from_me(x.author_id)
        and (x.title ilike q.term or x.body ilike q.term) order by x.created_at desc limit 20) p), '[]'::jsonb),
    'people', coalesce((select jsonb_agg(private.author_json(c.user_id) order by c.display_name) from (
      select x.user_id, x.display_name from public.community_members x, q where q.ok and x.display_name ilike q.term and private.still_here(x.user_id) order by x.display_name limit 10) c), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(private.event_json(e) order by e.starts_at desc) from (
      select x.* from public.community_events x, q where q.ok and (x.title ilike q.term or x.description ilike q.term) order by x.starts_at desc limit 10) e), '[]'::jsonb),
    'resources', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'url', r.url) order by r.title) from (
      select x.* from public.community_resources x, q where q.ok and (x.title ilike q.term or x.description ilike q.term) limit 10) r), '[]'::jsonb),
    'topics', coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'title', t.title) order by t.starts_on desc) from (
      select x.* from public.community_topics x, q where q.ok and x.published and (x.title ilike q.term or x.summary ilike q.term
        or exists (select 1 from public.community_topic_parts y where y.topic_id = x.id and (y.title ilike q.term or y.the_word ilike q.term or y.the_work ilike q.term)))
      limit 10) t), '[]'::jsonb));
$$;

-- Private messages ----------------------------------------------------------

create or replace function private.dm_json(m public.community_dms)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', m.id, 'body', m.body, 'createdAt', m.created_at, 'mine', m.author_id = auth.uid(),
    'author', private.author_json(m.author_id), 'hearts', 0, 'hearted', false,
    'replyTo', (select jsonb_build_object('id', q.id, 'name', private.author_json(q.author_id) ->> 'name', 'body', left(q.body, 140))
                from public.community_dms q where q.id = m.reply_to and q.removed_at is null));
$$;
grant execute on function private.dm_json(public.community_dms) to authenticated;

create or replace function public.community_inbox()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'person', private.author_json(o.other), 'lastAt', t.last_at,
    'last', (select left(d.body, 120) from public.community_dms d where d.thread_id = t.id and d.removed_at is null order by d.id desc limit 1),
    'unread', exists (select 1 from public.community_dms d where d.thread_id = t.id and d.author_id <> auth.uid()
      and d.created_at > case when t.first_id = auth.uid() then t.first_read_at else t.second_read_at end)) order by t.last_at desc), '[]'::jsonb)
  from public.community_threads t
  cross join lateral (select case when t.first_id = auth.uid() then t.second_id else t.first_id end as other) o
  where auth.uid() in (t.first_id, t.second_id) and not private.hidden_from_me(o.other);
$$;

create or replace function public.community_dm(p_thread bigint, p_version bigint default null, p_before bigint default null)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare t public.community_threads; v_other uuid; v_list jsonb;
begin
  select * into t from public.community_threads where id = p_thread;
  if not found then raise exception 'no_access'; end if;
  if p_before is null and p_version is not null and p_version = t.version then return jsonb_build_object('version', t.version); end if;
  v_other := case when t.first_id = auth.uid() then t.second_id else t.first_id end;
  select coalesce(jsonb_agg(private.dm_json(x) order by x.id), '[]'::jsonb) into v_list
  from (select * from public.community_dms d where d.thread_id = t.id and d.removed_at is null and (p_before is null or d.id < p_before)
        order by d.id desc limit 50) x;
  return jsonb_build_object('version', t.version, 'messages', v_list, 'more', jsonb_array_length(v_list) = 50,
    'person', private.author_json(v_other), 'canMessage', private.can_message(v_other));
end;
$$;

create or replace function public.community_post(p_id bigint)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.post_json(p) || jsonb_build_object('commentList', coalesce((
    select jsonb_agg(jsonb_build_object('id', c.id, 'body', c.body, 'createdAt', c.created_at,
      'mine', c.author_id = auth.uid(), 'author', private.author_json(c.author_id)) order by c.created_at, c.id)
    from public.community_comments c
    where c.post_id = p.id and c.removed_at is null and not private.hidden_from_me(c.author_id)), '[]'::jsonb))
  from public.community_posts p
  where p.id = p_id and p.removed_at is null;
$$;

-- Chat. Pass back the last version you saw; if nothing changed the answer is tiny.
create or replace function public.community_chat(p_slug text, p_version bigint default null, p_before bigint default null)
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare r public.community_rooms; v_list jsonb;
begin
  select * into r from public.community_rooms where slug = p_slug and kind = 'chat' and hidden_at is null;
  if not found then raise exception 'no_access'; end if;
  if p_before is null and p_version is not null and p_version = r.chat_version then
    return jsonb_build_object('version', r.chat_version);
  end if;
  select coalesce(jsonb_agg(private.message_json(x) order by x.id), '[]'::jsonb) into v_list
  from (select * from public.community_messages m
        where m.room_id = r.id and m.removed_at is null and not private.hidden_from_me(m.author_id)
          and (p_before is null or m.id < p_before)
        order by m.id desc limit 50) x;
  return jsonb_build_object('version', r.chat_version, 'messages', v_list, 'more', jsonb_array_length(v_list) = 50);
end;
$$;

create or replace function public.community_event_list()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'upcoming', coalesce((select jsonb_agg(private.event_json(e) order by e.starts_at)
      from public.community_events e where e.ends_at > now()), '[]'::jsonb),
    'past', coalesce((select jsonb_agg(private.event_json(e) order by e.starts_at desc)
      from (select * from public.community_events where ends_at <= now() and cancelled_at is null
            order by starts_at desc limit 40) e), '[]'::jsonb));
$$;

create or replace function public.community_event(p_id bigint)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.event_json(e) from public.community_events e where e.id = p_id;
$$;

create or replace function private.theme_json(t public.community_themes)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('month', t.month, 'title', t.title, 'intro', t.intro, 'scripture', t.scripture, 'questions', t.questions);
$$;
create or replace function private.book_json(b public.community_books)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('month', b.month, 'title', b.title, 'author', b.author, 'note', b.note,
    'readingPlan', b.reading_plan, 'link', b.link);
$$;
-- Only the date of the next part, so members know when to come back.
create or replace function private.next_part(p_topic bigint)
returns date language sql stable security definer set search_path = '' as $$
  select min(opens_on) from public.community_topic_parts where topic_id = p_topic and opens_on > private.today();
$$;
revoke all on function private.next_part(bigint) from public;
grant execute on function private.next_part(bigint) to authenticated;

create or replace function private.topic_json(t public.community_topics)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', t.id, 'title', t.title, 'summary', t.summary, 'startsOn', t.starts_on,
    'endsOn', t.ends_on, 'published', t.published, 'nextPartOn', private.next_part(t.id),
    'parts', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'title', p.title, 'opensOn', p.opens_on,
      'scriptureRef', p.scripture_ref, 'scriptureText', p.scripture_text, 'theWord', p.the_word, 'theWork', p.the_work,
      'practice', p.practice, 'journal', p.journal, 'sources', p.sources) order by p.opens_on, p.id)
      from public.community_topic_parts p where p.topic_id = t.id), '[]'::jsonb));
$$;
grant execute on function private.theme_json(public.community_themes), private.book_json(public.community_books),
  private.topic_json(public.community_topics) to authenticated;

-- This month's theme, book and devotional topic. A month with nothing set yet
-- keeps showing the last one.
create or replace function public.community_now()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'theme', (select private.theme_json(t) from public.community_themes t where t.month <= private.today() order by t.month desc limit 1),
    'book', (select private.book_json(b) from public.community_books b where b.month <= private.today() order by b.month desc limit 1),
    'topic', (select private.topic_json(t) from public.community_topics t
              where t.published and t.starts_on <= private.today() order by t.starts_on desc, t.id desc limit 1),
    'nextEvent', (select private.event_json(e) from public.community_events e
                  where e.ends_at > now() and e.cancelled_at is null order by e.starts_at limit 1));
$$;

create or replace function public.community_past_topics()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(private.topic_json(t) order by t.starts_on desc, t.id desc), '[]'::jsonb)
  from public.community_topics t where t.published and t.starts_on <= private.today();
$$;

create or replace function public.community_library()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', r.id, 'title', r.title, 'description', r.description,
    'kind', r.kind, 'url', r.url, 'createdAt', r.created_at) order by r.created_at desc, r.id desc), '[]'::jsonb)
  from public.community_resources r;
$$;

create or replace function public.community_hidden_list()
returns jsonb language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_agg(private.author_json(h.hidden_id) order by h.created_at), '[]'::jsonb)
  from public.community_hidden_members h where h.user_id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Writing: members
-- ---------------------------------------------------------------------------

create or replace function private.bump_chat(p_room bigint)
returns void language sql security definer set search_path = '' as $$
  update public.community_rooms set chat_version = chat_version + 1 where id = p_room;
$$;

create or replace function public.community_add_post(p_slug text, p_title text, p_body text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); r public.community_rooms; v_id bigint;
begin
  select * into r from public.community_rooms where slug = p_slug and hidden_at is null and kind not in ('chat', 'library');
  if not found then raise exception 'not_found'; end if;
  if r.admins_only and not private.is_admin() then raise exception 'admin_only'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if char_length(p_body) > 10000 or char_length(coalesce(p_title, '')) > 140 then raise exception 'too_long'; end if;
  if not private.is_admin() and (select count(*) from public.community_posts
     where author_id = v_me and created_at > now() - interval '1 hour') >= 10 then raise exception 'too_fast'; end if;
  insert into public.community_posts (room_id, author_id, title, body)
  values (r.id, v_me, trim(coalesce(p_title, '')), trim(p_body)) returning id into v_id;
  if r.kind = 'announcements' then perform private.announce(v_id); end if;
  return v_id;
end;
$$;

create or replace function public.community_edit_post(p_id bigint, p_title text, p_body text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member();
begin
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if char_length(p_body) > 10000 or char_length(coalesce(p_title, '')) > 140 then raise exception 'too_long'; end if;
  update public.community_posts set title = trim(coalesce(p_title, '')), body = trim(p_body), edited_at = now()
  where id = p_id and author_id = v_me and removed_at is null;
  if not found then raise exception 'not_found'; end if;
end;
$$;

create or replace function public.community_add_comment(p_post bigint, p_body text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); v_id bigint;
begin
  if not exists (select 1 from public.community_posts p join public.community_rooms r on r.id = p.room_id
                 where p.id = p_post and p.removed_at is null and r.hidden_at is null) then raise exception 'not_found'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if char_length(p_body) > 4000 then raise exception 'too_long'; end if;
  if (select count(*) from public.community_comments
      where author_id = v_me and created_at > now() - interval '1 minute') >= 10 then raise exception 'too_fast'; end if;
  insert into public.community_comments (post_id, author_id, body) values (p_post, v_me, trim(p_body)) returning id into v_id;
  perform private.notify((select author_id from public.community_posts where id = p_post), 'comment', p_post, null);
  return v_id;
end;
$$;

create or replace function public.community_send(p_slug text, p_body text, p_reply_to bigint default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); r public.community_rooms; v_id bigint;
begin
  select * into r from public.community_rooms where slug = p_slug and hidden_at is null and kind = 'chat';
  if not found then raise exception 'not_found'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if char_length(p_body) > 2000 then raise exception 'too_long'; end if;
  if (select count(*) from public.community_messages
      where author_id = v_me and created_at > now() - interval '1 minute') >= 20 then raise exception 'too_fast'; end if;
  if p_reply_to is not null and not exists (select 1 from public.community_messages m
     where m.id = p_reply_to and m.room_id = r.id and m.removed_at is null) then p_reply_to := null; end if;
  insert into public.community_messages (room_id, author_id, reply_to, body)
  values (r.id, v_me, p_reply_to, trim(p_body)) returning id into v_id;
  perform private.bump_chat(r.id);
  if p_reply_to is not null then
    perform private.notify((select author_id from public.community_messages where id = p_reply_to), 'reply', null, v_id);
  end if;
  return v_id;
end;
$$;

create or replace function public.community_heart(p_kind text, p_id bigint)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); v_room bigint;
begin
  if p_kind = 'post' then
    if not exists (select 1 from public.community_posts where id = p_id and removed_at is null) then raise exception 'not_found'; end if;
    delete from public.community_hearts where post_id = p_id and user_id = v_me;
    if found then return false; end if;
    insert into public.community_hearts (user_id, post_id) values (v_me, p_id) on conflict do nothing;
    perform private.notify((select author_id from public.community_posts where id = p_id), 'heart', p_id, null);
  elsif p_kind = 'message' then
    select room_id into v_room from public.community_messages where id = p_id and removed_at is null;
    if v_room is null then raise exception 'not_found'; end if;
    perform private.bump_chat(v_room);
    delete from public.community_hearts where message_id = p_id and user_id = v_me;
    if found then return false; end if;
    insert into public.community_hearts (user_id, message_id) values (v_me, p_id) on conflict do nothing;
  else raise exception 'not_found';
  end if;
  return true;
end;
$$;

create or replace function public.community_mark_read(p_slug text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.can_enter() then return; end if;
  insert into public.community_reads (user_id, room_id, read_at)
  select auth.uid(), r.id, now() from public.community_rooms r where r.slug = p_slug
  on conflict (user_id, room_id) do update set read_at = excluded.read_at;
end;
$$;

create or replace function public.community_rsvp(p_event bigint, p_going boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member();
begin
  if p_going then
    if not exists (select 1 from public.community_events where id = p_event and cancelled_at is null and ends_at > now()) then
      raise exception 'not_found'; end if;
    insert into public.community_event_rsvps (event_id, user_id) values (p_event, v_me) on conflict do nothing;
  else
    delete from public.community_event_rsvps where event_id = p_event and user_id = v_me;
  end if;
end;
$$;

create or replace function public.community_hide_member(p_user uuid, p_hide boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member();
begin
  if p_hide then
    if p_user = v_me then raise exception 'not_found'; end if;
    if exists (select 1 from public.community_members where user_id = p_user and role = 'admin') then raise exception 'is_admin'; end if;
    insert into public.community_hidden_members (user_id, hidden_id) values (v_me, p_user) on conflict do nothing;
  else
    delete from public.community_hidden_members where user_id = v_me and hidden_id = p_user;
  end if;
end;
$$;

create or replace function public.community_bookmark(p_post bigint, p_saved boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member();
begin
  if p_saved then
    if not exists (select 1 from public.community_posts where id = p_post and removed_at is null) then raise exception 'not_found'; end if;
    insert into public.community_bookmarks (user_id, post_id) values (v_me, p_post) on conflict do nothing;
  else delete from public.community_bookmarks where user_id = v_me and post_id = p_post;
  end if;
end;
$$;

create or replace function public.community_notices_read()
returns void language sql security definer set search_path = '' as $$
  update public.community_notices set read_at = now() where user_id = auth.uid() and read_at is null;
$$;

-- Finds or starts the conversation with someone.
create or replace function public.community_open_thread(p_to uuid)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); v_id bigint; v_first uuid := least(v_me, p_to); v_second uuid := greatest(v_me, p_to);
begin
  select id into v_id from public.community_threads where first_id = v_first and second_id = v_second;
  if v_id is not null then return v_id; end if;
  if not private.can_message(p_to) then raise exception 'no_messages'; end if;
  if not private.is_admin() and (select count(*) from public.community_threads
      where started_by = v_me and created_at > now() - interval '1 day') >= 10 then raise exception 'too_fast'; end if;
  insert into public.community_threads (first_id, second_id, started_by) values (v_first, v_second, v_me)
  on conflict (first_id, second_id) do nothing;
  select id into v_id from public.community_threads where first_id = v_first and second_id = v_second;
  return v_id;
end;
$$;

create or replace function public.community_send_dm(p_thread bigint, p_body text, p_reply_to bigint default null)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); t public.community_threads; v_id bigint;
begin
  select * into t from public.community_threads where id = p_thread and v_me in (first_id, second_id);
  if not found then raise exception 'not_found'; end if;
  if not private.can_message(case when t.first_id = v_me then t.second_id else t.first_id end) then raise exception 'no_messages'; end if;
  if char_length(trim(coalesce(p_body, ''))) = 0 then raise exception 'empty'; end if;
  if char_length(p_body) > 2000 then raise exception 'too_long'; end if;
  if (select count(*) from public.community_dms where author_id = v_me and created_at > now() - interval '1 minute') >= 20 then raise exception 'too_fast'; end if;
  if p_reply_to is not null and not exists (select 1 from public.community_dms where id = p_reply_to and thread_id = t.id and removed_at is null) then p_reply_to := null; end if;
  insert into public.community_dms (thread_id, author_id, reply_to, body) values (t.id, v_me, p_reply_to, trim(p_body)) returning id into v_id;
  update public.community_threads set version = version + 1, last_at = now(),
    first_read_at = case when first_id = v_me then now() else first_read_at end,
    second_read_at = case when second_id = v_me then now() else second_read_at end
  where id = t.id;
  return v_id;
end;
$$;

create or replace function public.community_read_thread(p_thread bigint)
returns void language sql security definer set search_path = '' as $$
  update public.community_threads set
    first_read_at = case when first_id = auth.uid() then now() else first_read_at end,
    second_read_at = case when second_id = auth.uid() then now() else second_read_at end
  where id = p_thread and auth.uid() in (first_id, second_id);
$$;

create or replace function private.target(p_kind text, p_id bigint, out author uuid, out body text)
language plpgsql stable security definer set search_path = '' as $$
begin
  if p_kind = 'post' then
    select p.author_id, concat_ws(E'\n', nullif(p.title, ''), p.body) into author, body from public.community_posts p where p.id = p_id;
  elsif p_kind = 'comment' then
    select c.author_id, c.body into author, body from public.community_comments c where c.id = p_id;
  elsif p_kind = 'message' then
    select m.author_id, m.body into author, body from public.community_messages m where m.id = p_id;
  elsif p_kind = 'dm' then
    -- Only the two people in the conversation, or an admin once it has been reported.
    select d.author_id, d.body into author, body from public.community_dms d join public.community_threads t on t.id = d.thread_id
    where d.id = p_id and (auth.uid() in (t.first_id, t.second_id) or (private.is_admin() and exists (
      select 1 from public.community_reports r where r.target_kind = 'dm' and r.target_id = d.id)));
  end if;
  if author is null then raise exception 'not_found'; end if;
end;
$$;

create or replace function public.community_report(p_kind text, p_id bigint, p_reason text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); t record;
begin
  select * into t from private.target(p_kind, p_id);
  if (select count(*) from public.community_reports
      where reporter_id = v_me and created_at > now() - interval '1 hour') >= 20 then raise exception 'too_fast'; end if;
  insert into public.community_reports (reporter_id, target_kind, target_id, target_author, snapshot, reason, note)
  values (v_me, p_kind, p_id, t.author, left(t.body, 2000), p_reason, left(trim(coalesce(p_note, '')), 1000))
  on conflict do nothing;
end;
$$;

-- She can take down her own words. An admin can take down anyone's.
create or replace function public.community_remove(p_kind text, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_member(); t record; v_admin boolean := private.is_admin(); v_room bigint;
begin
  select * into t from private.target(p_kind, p_id);
  if t.author <> v_me and not v_admin then raise exception 'admin_only'; end if;
  if p_kind = 'post' then
    update public.community_posts set removed_at = now(), removed_by = v_me, pinned = false where id = p_id and removed_at is null;
  elsif p_kind = 'comment' then
    update public.community_comments set removed_at = now(), removed_by = v_me where id = p_id and removed_at is null;
  elsif p_kind = 'message' then
    update public.community_messages set removed_at = now(), removed_by = v_me where id = p_id and removed_at is null returning room_id into v_room;
    perform private.bump_chat(v_room);
  else
    update public.community_dms set removed_at = now(), removed_by = v_me where id = p_id and removed_at is null returning thread_id into v_room;
    update public.community_threads set version = version + 1 where id = v_room;
  end if;
  update public.community_reports set resolved_at = now(), resolved_by = v_me,
    outcome = case when t.author = v_me then 'Taken down by its writer' else 'Removed' end
  where target_kind = p_kind and target_id = p_id and resolved_at is null;
  if t.author <> v_me then
    perform private.log('Removed a ' || case p_kind when 'dm' then 'private message' when 'message' then 'chat message' else p_kind end, left(t.body, 200));
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Writing: admins
-- ---------------------------------------------------------------------------

create or replace function public.community_restore(p_kind text, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare v_room bigint;
begin
  perform private.need_admin();
  if p_kind = 'post' then update public.community_posts set removed_at = null, removed_by = null where id = p_id;
  elsif p_kind = 'comment' then update public.community_comments set removed_at = null, removed_by = null where id = p_id;
  elsif p_kind = 'message' then
    update public.community_messages set removed_at = null, removed_by = null where id = p_id returning room_id into v_room;
    perform private.bump_chat(v_room);
  elsif p_kind = 'dm' then
    update public.community_dms set removed_at = null, removed_by = null where id = p_id returning thread_id into v_room;
    update public.community_threads set version = version + 1 where id = v_room;
  else raise exception 'not_found';
  end if;
  perform private.log('Put back something that was taken down', '');
end;
$$;

create or replace function public.community_keep(p_report bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.community_reports;
begin
  perform private.need_admin();
  select * into r from public.community_reports where id = p_report;
  if not found then raise exception 'not_found'; end if;
  update public.community_reports set resolved_at = now(), resolved_by = auth.uid(), outcome = 'Kept'
  where target_kind = r.target_kind and target_id = r.target_id and resolved_at is null;
  perform private.log('Looked at a report and left it up', left(r.snapshot, 200));
end;
$$;

create or replace function public.community_block(p_user uuid, p_reason text, p_remove_all boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare m public.community_members;
begin
  perform private.need_admin();
  select * into m from public.community_members where user_id = p_user;
  if not found then raise exception 'not_found'; end if;
  if m.role = 'admin' then raise exception 'is_admin'; end if;
  update public.community_members set blocked_at = now(), blocked_reason = left(coalesce(p_reason, ''), 500) where user_id = p_user;
  if p_remove_all then
    update public.community_posts set removed_at = now(), removed_by = auth.uid(), pinned = false where author_id = p_user and removed_at is null;
    update public.community_comments set removed_at = now(), removed_by = auth.uid() where author_id = p_user and removed_at is null;
    update public.community_messages set removed_at = now(), removed_by = auth.uid() where author_id = p_user and removed_at is null;
    update public.community_dms set removed_at = now(), removed_by = auth.uid() where author_id = p_user and removed_at is null;
    update public.community_threads set version = version + 1 where p_user in (first_id, second_id);
    update public.community_rooms set chat_version = chat_version + 1 where kind = 'chat';
    update public.community_reports set resolved_at = now(), resolved_by = auth.uid(), outcome = 'Member blocked'
    where target_author = p_user and resolved_at is null;
  end if;
  perform private.log('Blocked ' || m.display_name, coalesce(p_reason, ''));
end;
$$;

create or replace function public.community_unblock(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  perform private.need_admin();
  update public.community_members set blocked_at = null, blocked_reason = '' where user_id = p_user returning display_name into v_name;
  if v_name is null then raise exception 'not_found'; end if;
  perform private.log('Unblocked ' || v_name, '');
end;
$$;

create or replace function public.community_pin(p_post bigint, p_pinned boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_admin();
  update public.community_posts set pinned = p_pinned where id = p_post and removed_at is null;
  if not found then raise exception 'not_found'; end if;
end;
$$;

-- Adds or changes a Zoom call. When asked to, also drops it in Announcements.
create or replace function public.community_save_event(p_id bigint, p_title text, p_description text,
  p_starts timestamptz, p_ends timestamptz, p_zoom text, p_recording text, p_announce boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_me uuid := private.need_admin(); v_id bigint := p_id; v_room bigint; v_post bigint;
begin
  if p_id is null then
    insert into public.community_events (title, description, starts_at, ends_at, zoom_url, recording_url, created_by)
    values (trim(p_title), trim(coalesce(p_description, '')), p_starts, p_ends, trim(coalesce(p_zoom, '')), trim(coalesce(p_recording, '')), v_me)
    returning id into v_id;
  else
    update public.community_events set title = trim(p_title), description = trim(coalesce(p_description, '')),
      starts_at = p_starts, ends_at = p_ends, zoom_url = trim(coalesce(p_zoom, '')), recording_url = trim(coalesce(p_recording, ''))
    where id = p_id;
    if not found then raise exception 'not_found'; end if;
  end if;
  if p_announce then
    select id into v_room from public.community_rooms where kind = 'announcements' and hidden_at is null order by sort_order limit 1;
    if v_room is not null then
      insert into public.community_posts (room_id, author_id, title, body, event_id)
      values (v_room, v_me, trim(p_title), coalesce(nullif(trim(p_description), ''), 'New Zoom call on the calendar.'), v_id)
      returning id into v_post;
      perform private.announce(v_post);
    end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.community_cancel_event(p_id bigint, p_cancelled boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_admin();
  update public.community_events set cancelled_at = case when p_cancelled then now() end where id = p_id;
  if not found then raise exception 'not_found'; end if;
end;
$$;

create or replace function public.community_save_theme(p_month date, p_title text, p_intro text, p_scripture text, p_questions text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_admin();
  insert into public.community_themes (month, title, intro, scripture, questions)
  values (p_month, trim(p_title), trim(coalesce(p_intro, '')), trim(coalesce(p_scripture, '')), trim(coalesce(p_questions, '')))
  on conflict (month) do update set title = excluded.title, intro = excluded.intro, scripture = excluded.scripture, questions = excluded.questions;
end;
$$;

create or replace function public.community_save_book(p_month date, p_title text, p_author text, p_note text, p_plan text, p_link text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_admin();
  insert into public.community_books (month, title, author, note, reading_plan, link)
  values (p_month, trim(p_title), trim(coalesce(p_author, '')), trim(coalesce(p_note, '')), trim(coalesce(p_plan, '')), trim(coalesce(p_link, '')))
  on conflict (month) do update set title = excluded.title, author = excluded.author, note = excluded.note,
    reading_plan = excluded.reading_plan, link = excluded.link;
end;
$$;

create or replace function public.community_save_topic(p_id bigint, p_title text, p_summary text, p_starts date, p_ends date, p_published boolean)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint := p_id;
begin
  perform private.need_admin();
  if p_id is null then
    insert into public.community_topics (title, summary, starts_on, ends_on, published)
    values (trim(p_title), trim(coalesce(p_summary, '')), p_starts, p_ends, p_published) returning id into v_id;
  else
    update public.community_topics set title = trim(p_title), summary = trim(coalesce(p_summary, '')),
      starts_on = p_starts, ends_on = p_ends, published = p_published where id = p_id;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.community_save_part(p_id bigint, p_topic bigint, p_title text, p_opens date, p_ref text,
  p_scripture text, p_word text, p_work text, p_practice text, p_journal text, p_sources text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint := p_id;
begin
  perform private.need_admin();
  if p_id is null then
    insert into public.community_topic_parts (topic_id, title, opens_on, scripture_ref, scripture_text, the_word, the_work, practice, journal, sources)
    values (p_topic, trim(p_title), p_opens, trim(coalesce(p_ref, '')), trim(coalesce(p_scripture, '')), trim(coalesce(p_word, '')),
      trim(coalesce(p_work, '')), trim(coalesce(p_practice, '')), trim(coalesce(p_journal, '')), trim(coalesce(p_sources, '')))
    returning id into v_id;
  else
    update public.community_topic_parts set title = trim(p_title), opens_on = p_opens, scripture_ref = trim(coalesce(p_ref, '')),
      scripture_text = trim(coalesce(p_scripture, '')), the_word = trim(coalesce(p_word, '')), the_work = trim(coalesce(p_work, '')),
      practice = trim(coalesce(p_practice, '')), journal = trim(coalesce(p_journal, '')), sources = trim(coalesce(p_sources, ''))
    where id = p_id and topic_id = p_topic;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.community_save_resource(p_id bigint, p_title text, p_description text, p_kind text, p_url text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare v_id bigint := p_id;
begin
  perform private.need_admin();
  if p_id is null then
    insert into public.community_resources (title, description, kind, url)
    values (trim(p_title), trim(coalesce(p_description, '')), p_kind, trim(p_url)) returning id into v_id;
  else
    update public.community_resources set title = trim(p_title), description = trim(coalesce(p_description, '')), kind = p_kind, url = trim(p_url)
    where id = p_id;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_id;
end;
$$;

create or replace function public.community_delete_item(p_kind text, p_id bigint)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.need_admin();
  if p_kind = 'topic' then delete from public.community_topics where id = p_id;
  elsif p_kind = 'part' then delete from public.community_topic_parts where id = p_id;
  elsif p_kind = 'resource' then delete from public.community_resources where id = p_id;
  else raise exception 'not_found';
  end if;
  perform private.log('Deleted a ' || p_kind, p_id::text);
end;
$$;

create or replace function public.community_save_room(p_slug text, p_name text, p_emoji text, p_group text, p_description text,
  p_kind text, p_order int, p_admins_only boolean, p_hidden boolean)
returns text language plpgsql security definer set search_path = '' as $$
declare v_slug text := p_slug;
begin
  perform private.need_admin();
  if v_slug is null then
    if p_kind not in ('posts', 'chat') then raise exception 'not_found'; end if;
    v_slug := trim(both '-' from regexp_replace(lower(p_name), '[^a-z0-9]+', '-', 'g'));
    if char_length(v_slug) < 2 then raise exception 'empty'; end if;
    v_slug := left(v_slug, 50);
    if exists (select 1 from public.community_rooms where slug = v_slug) then
      v_slug := v_slug || '-' || (select count(*) + 1 from public.community_rooms);
    end if;
    insert into public.community_rooms (slug, name, emoji, group_name, description, kind, sort_order, admins_only)
    values (v_slug, trim(p_name), trim(coalesce(p_emoji, '')), coalesce(nullif(trim(p_group), ''), 'General Community'),
      trim(coalesce(p_description, '')), p_kind, coalesce(p_order, 100), p_kind = 'posts' and coalesce(p_admins_only, false));
  else
    update public.community_rooms set name = trim(p_name), emoji = trim(coalesce(p_emoji, '')),
      group_name = coalesce(nullif(trim(p_group), ''), 'General Community'), description = trim(coalesce(p_description, '')),
      admins_only = kind not in ('chat', 'library') and coalesce(p_admins_only, false), sort_order = coalesce(p_order, sort_order), hidden_at = case when p_hidden then coalesce(hidden_at, now()) end
    where slug = v_slug;
    if not found then raise exception 'not_found'; end if;
  end if;
  return v_slug;
end;
$$;

create or replace function public.community_set_admin(p_user uuid, p_admin boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  if p_user = private.need_admin() then raise exception 'is_admin'; end if;
  update public.community_members set role = case when p_admin then 'admin' else 'member' end
  where user_id = p_user and blocked_at is null returning display_name into v_name;
  if v_name is null then raise exception 'not_found'; end if;
  if not p_admin then
    delete from public.community_admin_emails a using auth.users u where u.id = p_user and a.email = lower(u.email);
  end if;
  perform private.log(case when p_admin then 'Made an admin: ' else 'No longer an admin: ' end || v_name, '');
end;
$$;

-- What the admin pages show ------------------------------------------------

create or replace function public.community_admin_setup()
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'admin_only'; end if;
  return jsonb_build_object(
    'themes', coalesce((select jsonb_agg(private.theme_json(t) order by t.month desc) from public.community_themes t), '[]'::jsonb),
    'books', coalesce((select jsonb_agg(private.book_json(b) order by b.month desc) from public.community_books b), '[]'::jsonb),
    'topics', coalesce((select jsonb_agg(private.topic_json(t) order by t.starts_on desc, t.id desc) from public.community_topics t), '[]'::jsonb),
    'rooms', coalesce((select jsonb_agg(jsonb_build_object('slug', r.slug, 'name', r.name, 'description', r.description,
      'kind', r.kind, 'emoji', r.emoji, 'group', r.group_name, 'adminsOnly', r.admins_only, 'order', r.sort_order, 'hidden', r.hidden_at is not null) order by r.sort_order, r.id)
      from public.community_rooms r), '[]'::jsonb));
end;
$$;

create or replace function public.community_admin_members()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_admin();
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.user_id, 'name', c.display_name, 'email', p.email,
    'isAdmin', c.role = 'admin', 'joinedAt', c.joined_at, 'blocked', c.blocked_at is not null, 'blockedReason', c.blocked_reason,
    'paid', private.has_paid(c.user_id),
    'status', (select m.status from public.memberships m where m.user_id = c.user_id order by m.created_at desc limit 1),
    'me', c.user_id = auth.uid()) order by c.role, lower(c.display_name))
    from public.community_members c join public.profiles p on p.id = c.user_id), '[]'::jsonb);
end;
$$;

create or replace function public.community_admin_reports()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform private.need_admin();
  return jsonb_build_object(
    'open', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'kind', r.target_kind, 'targetId', r.target_id,
      'text', r.snapshot, 'reason', r.reason, 'note', r.note, 'createdAt', r.created_at,
      'author', private.author_json(r.target_author), 'reporter', private.author_json(r.reporter_id)) order by r.created_at)
      from public.community_reports r where r.resolved_at is null), '[]'::jsonb),
    'done', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'kind', r.target_kind, 'targetId', r.target_id,
      'text', left(r.snapshot, 200), 'outcome', r.outcome, 'resolvedAt', r.resolved_at) order by r.resolved_at desc)
      from (select * from public.community_reports where resolved_at is not null order by resolved_at desc limit 20) r), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'action', l.action, 'detail', l.detail, 'createdAt', l.created_at,
      'admin', private.author_json(l.admin_id) ->> 'name') order by l.id desc)
      from (select * from public.community_mod_log order by id desc limit 30) l), '[]'::jsonb));
end;
$$;

-- Only signed-in people can call any of this; signed-out visitors can't call it at all.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.proname like 'community\_%'
  loop
    execute format('revoke all on function %s from public, anon', f.sig);
    execute format('grant execute on function %s to authenticated', f.sig);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- The rooms
-- ---------------------------------------------------------------------------

-- Names, emoji and order follow Jazmine's old Circle space, with Announcements added.
insert into public.community_rooms (slug, name, emoji, description, kind, admins_only, sort_order) values
  ('start-here', 'Start Here', '👋', 'New? Read this first.', 'posts', true, 1),
  ('announcements', 'Announcements', '📣', 'News and Zoom calls. Add a call to your calendar right from here.', 'announcements', true, 2),
  ('resource-library', 'Resource Library', '📖', 'Worksheets, recordings and earlier topics.', 'library', true, 3),
  ('readher-room', 'ReadHER Room', '📚', 'Our book of the month.', 'book', false, 4),
  ('healing-theme', 'Monthly Healing Theme', '📚', 'What we are working on together this month.', 'theme', false, 5),
  ('the-word-the-work', 'The Word + The Work', '🙏🏾', 'Scripture and what is happening in the brain, one topic for a few weeks.', 'devotional', false, 6),
  ('her-lounge', 'HER Lounge', '💬', 'The open chat. Come in any time and talk.', 'chat', false, 7);
