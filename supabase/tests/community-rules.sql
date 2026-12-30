-- Checks the community's rules on a scratch database. Every check that fails stops the run.
-- Run order: supabase-stand-in.sql, src/lib/database.sql, supabase/community.sql, this file.
\set ON_ERROR_STOP 1
set client_min_messages = notice;

create schema test;
grant usage on schema test to anon, authenticated;
create table test.people (name text primary key, id uuid not null default gen_random_uuid());
grant select on test.people to anon, authenticated;
insert into test.people (name) values ('admin'), ('dana'), ('kim'), ('unpaid'), ('lapsed'), ('pastdue'), ('expired'), ('trial'), ('impostor');

insert into public.community_admin_emails values ('admin@test.example'), ('impostor@test.example');
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data)
  select id, name || '@test.example', case when name <> 'impostor' then now() end, jsonb_build_object('full_name', initcap(name)) from test.people;
insert into public.memberships (user_id, stripe_subscription_id, status, current_period_end)
  select id, 'sub_' || name,
    case name when 'lapsed' then 'canceled' when 'pastdue' then 'past_due' when 'trial' then 'trialing' else 'active' end,
    case name when 'expired' then now() - interval '10 days' else now() + interval '20 days' end
  from test.people where name in ('dana', 'kim', 'lapsed', 'pastdue', 'expired', 'trial');

create function test.become(p text) returns void language plpgsql as $$
begin
  if p is null then
    perform set_config('request.jwt.claims', '{"role":"anon"}', false); set role anon;
  else
    perform set_config('request.jwt.claims', jsonb_build_object('role', 'authenticated', 'sub', (select id from test.people where name = p))::text, false);
    set role authenticated;
  end if;
end $$;
create function test.is(got anyelement, want anyelement, what text) returns void language plpgsql as $$
begin
  if got is distinct from want then raise exception 'FAILED: % (got %, wanted %)', what, got, want; end if;
  raise notice 'ok  %', what;
end $$;
-- Runs a statement and returns the error it stopped with, or 'worked'.
create function test.try(q text) returns text language plpgsql as $$
begin execute q; return 'worked';
exception when insufficient_privilege then return 'denied'; when others then return sqlerrm; end $$;
create function test.id(p text) returns uuid language sql stable as $$ select id from test.people where name = p $$;
grant execute on all functions in schema test to anon, authenticated;

-- Who gets in ---------------------------------------------------------------
select test.become(null);
select test.is(test.try('select public.community_enter()'), 'denied', 'signed out: cannot even ask to come in');
select test.is(test.try('select * from public.community_posts'), 'denied', 'signed out: cannot read posts');
select test.is(test.try('select * from public.community_members'), 'denied', 'signed out: cannot read members');
reset role;

select test.become('unpaid');
select test.is(public.community_enter() ->> 'state', 'unpaid', 'signed in, never paid: turned away');
select test.is((select count(*) from public.community_rooms), 0::bigint, 'never paid: sees no rooms');
select test.is(test.try($$select public.community_send('her-lounge', 'hi')$$), 'no_access', 'never paid: cannot chat');
select test.is(test.try($$select public.community_chat('her-lounge')$$), 'no_access', 'never paid: cannot read chat');
reset role;
select test.become('lapsed');   select test.is(public.community_enter() ->> 'state', 'lapsed', 'cancelled: turned away as lapsed'); reset role;
select test.become('pastdue');  select test.is(public.community_enter() ->> 'state', 'lapsed', 'card failed: turned away as lapsed'); reset role;
select test.become('expired');  select test.is(public.community_enter() ->> 'state', 'lapsed', 'paid period ended 10 days ago: turned away'); reset role;
select test.become('impostor'); select test.is(public.community_enter() ->> 'state', 'unpaid', 'admin email that was never confirmed: not an admin'); reset role;
select test.become('trial');    select test.is(public.community_enter() ->> 'state', 'guidelines', 'free trial: let in'); reset role;

select test.become('dana');
select test.is(public.community_enter() ->> 'state', 'guidelines', 'paid: asked to agree to the guidelines first');
select test.is(test.try($$select public.community_send('her-lounge', 'hi')$$), 'guidelines', 'no posting before agreeing');
select public.community_accept_guidelines();
select test.is(public.community_enter() ->> 'state', 'ok', 'paid and agreed: in');
select test.is(jsonb_array_length(public.community_shell() -> 'rooms'), 7, 'member sees all seven rooms');
reset role;
select test.become('kim');   select public.community_enter(); select public.community_accept_guidelines(); reset role;
select test.become('admin'); select test.is(public.community_enter() -> 'me' ->> 'isAdmin', 'true', 'admin email, confirmed: admin without paying');
select public.community_accept_guidelines(); reset role;

-- Posting --------------------------------------------------------------------
select test.become('dana');
select public.community_send('her-lounge', 'Hello lounge') as msg \gset
select public.community_add_post('healing-theme', 'My first post', 'Glad to be here') as post \gset
select public.community_add_comment(:post, 'Adding to this') as comment \gset
select test.is(test.try($$select public.community_add_post('announcements', 'x', 'x')$$), 'admin_only', 'members cannot post announcements');
select test.is(test.try($$insert into public.community_posts (room_id, author_id, body) values (1, auth.uid(), 'x')$$), 'denied', 'no writing around the functions');
select test.is(test.try($$update public.community_members set role = 'admin' where user_id = auth.uid()$$), 'denied', 'cannot make herself an admin');
select test.is(test.try($$select blocked_reason from public.community_members$$), 'denied', 'members cannot read who is blocked or why');
select test.is(test.try($$select email from public.profiles$$), 'denied', 'members cannot read email addresses');
select test.is(test.try($$select public.community_admin_members()$$), 'admin_only', 'members cannot open the member list');
select test.is(test.try($$select public.community_admin_reports()$$), 'admin_only', 'members cannot open reports');
select test.is(test.try($$select public.community_save_theme('2026-12-01', 'x', '', '', '')$$), 'admin_only', 'members cannot set the theme');
select test.is(test.try($$select public.community_save_event(null, 'x', '', now(), now() + interval '1 hour', '', '', false)$$), 'admin_only', 'members cannot add calls');
select test.is(test.try(format('select public.community_pin(%s, true)', :post)), 'admin_only', 'members cannot pin');
select test.is(test.try($$select private.need_admin()$$), 'denied', 'inner checks cannot be called directly');
reset role;

select test.become('kim');
select test.is(jsonb_array_length(public.community_feed('healing-theme') -> 'posts'), 1, 'another member sees the post');
select test.is(jsonb_array_length(public.community_chat('her-lounge') -> 'messages'), 1, 'another member sees the message');
select test.is((select (r ->> 'unread')::int from jsonb_array_elements(public.community_shell() -> 'rooms') r where r ->> 'slug' = 'her-lounge'), 1, 'unread count shows 1');
select public.community_mark_read('her-lounge');
select test.is((select (r ->> 'unread')::int from jsonb_array_elements(public.community_shell() -> 'rooms') r where r ->> 'slug' = 'her-lounge'), 0, 'unread count clears');
select test.is(test.try(format($$select public.community_edit_post(%s, 'x', 'x')$$, :post)), 'not_found', 'cannot edit someone else''s post');
select test.is(test.try(format($$select public.community_remove('post', %s)$$, :post)), 'admin_only', 'cannot remove someone else''s post');
select test.is(public.community_heart('post', :post), true, 'heart on');
select test.is(public.community_heart('post', :post), false, 'heart off');
select test.is((public.community_chat('her-lounge', (public.community_chat('her-lounge') ->> 'version')::bigint) ? 'messages'), false, 'chat answers "nothing new" when nothing changed');

-- Hiding, reporting ----------------------------------------------------------
select public.community_hide_member(test.id('dana'), true);
select test.is(jsonb_array_length(public.community_feed('healing-theme') -> 'posts'), 0, 'hidden member''s posts are gone for her');
select test.is(jsonb_array_length(public.community_chat('her-lounge') -> 'messages'), 0, 'hidden member''s chat is gone for her');
select public.community_hide_member(test.id('dana'), false);
select test.is(test.try(format('select public.community_hide_member(%L, true)', test.id('admin'))), 'is_admin', 'admins cannot be hidden');
select public.community_report('post', :post, 'unkind', 'please look');
select public.community_report('message', :msg, 'private', '');
select public.community_report('message', :msg, 'private', 'again');
reset role;

select test.become('dana');
select test.is((select count(*) from public.community_reports), 0::bigint, 'the person reported cannot see the report');
reset role;

select test.become('admin');
select test.is(jsonb_array_length(public.community_admin_reports() -> 'open'), 2, 'admin sees two reports, repeats ignored');
select public.community_remove('post', :post);
select test.is(jsonb_array_length(public.community_admin_reports() -> 'open'), 1, 'removing the post closes its report');
reset role;
select test.become('kim');
select test.is(public.community_post(:post) is null, true, 'removed post is gone');
select test.is((select count(*) from public.community_comments), 0::bigint, 'and so are its comments');
reset role;
select test.become('admin'); select public.community_restore('post', :post); reset role;
select test.become('kim'); select test.is(public.community_post(:post) ->> 'title', 'My first post', 'admin can put it back'); reset role;

-- Bell, saved posts, search -----------------------------------------------------
select test.become('kim');
select public.community_add_comment(:post, 'So glad you came');
select public.community_bookmark(:post, true);
select test.is(jsonb_array_length(public.community_saved()), 1, 'she can save a post');
select test.is(jsonb_array_length(public.community_search('first post') -> 'posts'), 1, 'search finds a post');
select test.is(jsonb_array_length(public.community_search('100%') -> 'posts'), 0, 'search treats % as a plain character');
reset role;
select test.become('dana');
select test.is(public.community_notice_list() -> 0 ->> 'kind', 'comment', 'a comment on her post shows under the bell');
select test.is((public.community_shell() ->> 'notices')::int > 0, true, 'and the bell has a number');
select public.community_notices_read();
select test.is((public.community_shell() ->> 'notices')::int, 0, 'looking clears it');
select test.is((select count(*) from public.community_bookmarks), 0::bigint, 'nobody else sees what she saved');
reset role;

-- Private messages --------------------------------------------------------------
select test.become('dana');
select public.community_open_thread(test.id('kim')) as thread \gset
select public.community_send_dm(:thread, 'Just between us') as dm \gset
select test.is(public.community_open_thread(test.id('kim')), :thread::bigint, 'one conversation per pair');
reset role;
select test.become('kim');
select test.is((public.community_shell() ->> 'messages')::int, 1, 'the other woman sees one new message');
select test.is(public.community_dm(:thread) -> 'messages' -> 0 ->> 'body', 'Just between us', 'and can read it');
select public.community_read_thread(:thread);
select test.is((public.community_shell() ->> 'messages')::int, 0, 'reading clears it');
reset role;
select test.become('admin');
select test.is((select count(*) from public.community_dms), 0::bigint, 'an admin cannot read private messages');
select test.is(test.try(format('select public.community_dm(%s)', :thread)), 'no_access', 'an admin cannot open the conversation');
select test.is(test.try(format($$select public.community_remove('dm', %s)$$, :dm)), 'not_found', 'an admin cannot touch one nobody reported');
reset role;
select test.become('trial'); select public.community_accept_guidelines();
select test.is(test.try(format('select public.community_dm(%s)', :thread)), 'no_access', 'another member cannot open the conversation');
select test.is(test.try(format($$select public.community_send_dm(%s, 'hi')$$, :thread)), 'not_found', 'or write in it');
select test.is(test.try(format($$select public.community_report('dm', %s, 'other', '')$$, :dm)), 'not_found', 'or report it to peek at it');
reset role;
select test.become('kim');
select public.community_report('dm', :dm, 'unkind', '');
select public.community_hide_member(test.id('dana'), true);
reset role;
select test.become('dana');
select test.is(test.try(format($$select public.community_send_dm(%s, 'hello?')$$, :thread)), 'no_messages', 'hiding someone stops her messages');
reset role;
select test.become('kim'); select public.community_hide_member(test.id('dana'), false); select public.community_update_me('Kim', '', false); reset role;
select test.become('dana');
select test.is(test.try(format($$select public.community_send_dm(%s, 'hello?')$$, :thread)), 'no_messages', 'turning messages off stops them');
reset role;
select test.become('admin');
select test.is(public.community_admin_reports() -> 'open' -> -1 ->> 'text', 'Just between us', 'admin sees only the message that was reported');
select public.community_remove('dm', :dm);
reset role;
select test.become('kim'); select test.is(jsonb_array_length(public.community_dm(:thread) -> 'messages'), 0, 'and can take it down'); reset role;

-- Blocking -------------------------------------------------------------------
select test.become('admin');
select test.is(test.try(format($$select public.community_block(%L, 'x')$$, test.id('admin'))), 'is_admin', 'an admin cannot be blocked');
select public.community_block(test.id('dana'), 'test', true);
reset role;
select test.become('dana');
select test.is(public.community_enter() ->> 'state', 'blocked', 'blocked member is turned away though she has paid');
select test.is((select count(*) from public.community_posts), 0::bigint, 'blocked member reads nothing');
select test.is(test.try($$select public.community_send('her-lounge', 'hi')$$), 'no_access', 'blocked member cannot chat');
reset role;
select test.become('kim'); select test.is(jsonb_array_length(public.community_chat('her-lounge') -> 'messages'), 0, 'her messages came down with her'); reset role;
select test.become('admin'); select public.community_unblock(test.id('dana')); reset role;
select test.become('dana'); select test.is(public.community_enter() ->> 'state', 'ok', 'unblocked: back in'); reset role;

-- Calls, theme, book, topic ----------------------------------------------------
select test.become('admin');
select public.community_save_event(null, 'Saturday call', 'Bring a journal', now() + interval '3 days', now() + interval '3 days 90 minutes', 'https://zoom.us/j/000', '', true) as ev \gset
select test.is(test.try($$select public.community_save_event(null, 'x', '', now(), now() + interval '1 hour', 'javascript:alert(1)', '', false)$$) <> 'worked', true, 'only https links are accepted for Zoom');
select public.community_save_theme(date_trunc('month', private.today())::date, 'This month', '', '', '');
select public.community_save_theme((date_trunc('month', private.today()) + interval '1 month')::date, 'Next month', '', '', '');
select public.community_save_book(date_trunc('month', private.today())::date, 'A book', 'An author', '', '', '');
select public.community_save_topic(null, 'A topic', '', private.today(), private.today() + 21, false) as topic \gset
select public.community_save_part(null, :topic, 'Part 1', private.today(), '', '', 'w', 'k', '', '', '');
select public.community_save_part(null, :topic, 'Part 2', private.today() + 7, '', '', 'w', 'k', '', '', '');
reset role;

select test.become('kim');
select test.is(public.community_feed('announcements') -> 'posts' -> 0 -> 'event' ->> 'zoomUrl', 'https://zoom.us/j/000', 'the call is in Announcements with its link');
select public.community_rsvp(:ev, true);
select test.is(public.community_event(:ev) ->> 'going', 'true', 'she can say she is coming');
select test.is(public.community_event(:ev) ->> 'goingCount', null, 'members do not see who else is coming');
select test.is(public.community_now() -> 'theme' ->> 'title', 'This month', 'this month''s theme shows');
select test.is((select count(*) from public.community_themes), 1::bigint, 'next month''s theme stays hidden');
select test.is(jsonb_typeof(public.community_now() -> 'topic'), 'null', 'an unpublished topic stays hidden');
reset role;
select test.become('admin');
select public.community_save_topic(:topic, 'A topic', '', private.today(), private.today() + 21, true);
select test.is((public.community_event(:ev) ->> 'goingCount')::int, 1, 'admin sees how many are coming');
reset role;
select test.become('kim');
select test.is(jsonb_array_length(public.community_now() -> 'topic' -> 'parts'), 1, 'only the part that has opened shows');
select test.is(public.community_now() -> 'topic' ->> 'nextPartOn', (private.today() + 7)::text, 'and she is told when the next one opens');
reset role;

-- A Stripe cancellation, written the way the webhook writes it ------------------
set role service_role;
update public.memberships set status = 'canceled' where stripe_subscription_id = 'sub_kim';
reset role;
select test.become('kim');
select test.is(public.community_enter() ->> 'state', 'lapsed', 'subscription cancelled: out on her next click');
select test.is((select count(*) from public.community_posts), 0::bigint, 'and the database returns nothing');
select test.is(test.try($$select public.community_chat('her-lounge')$$), 'no_access', 'an open chat window stops too');
select test.is(test.try(format('select public.community_dm(%s)', :thread)), 'no_access', 'and so do private messages');
reset role;
select test.become('dana'); select test.is(jsonb_array_length(public.community_search('kim') -> 'people'), 0, 'and she stops coming up in search'); reset role;
set role service_role;
update public.memberships set status = 'active' where stripe_subscription_id = 'sub_kim';
reset role;
select test.become('kim'); select test.is(public.community_enter() ->> 'state', 'ok', 'pays again: back in, nothing lost'); reset role;
select test.become('dana'); select test.is(jsonb_array_length(public.community_search('kim') -> 'people'), 1, 'and shows in search again'); reset role;

-- Going too fast ---------------------------------------------------------------
select test.become('kim');
select count(public.community_send('her-lounge', 'n' || g)) from generate_series(1, 20) g;
select test.is(test.try($$select public.community_send('her-lounge', 'one more')$$), 'too_fast', 'more than 20 messages a minute is stopped');
reset role;
select 'ALL CHECKS PASSED' as result;
