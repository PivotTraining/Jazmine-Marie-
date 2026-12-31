-- For the test copy only. Every person and post here is made up and says so.
insert into auth.users (id, email, email_confirmed_at, raw_user_meta_data) values
  ('00000000-0000-4000-8000-000000000001', 'member@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000002', 'new@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000003', 'admin@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000004', 'unpaid@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000005', 'lapsed@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000006', 'blocked@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000007', 'member2@sample.invalid', now(), '{}'),
  ('00000000-0000-4000-8000-000000000008', 'member3@sample.invalid', now(), '{}');
insert into public.profiles (id, email, full_name)
  select id, email, case right(id::text, 1)
    when '1' then 'Sample Member One' when '2' then 'New Sample Member' when '3' then 'Sample Admin' when '4' then 'Unpaid Sample'
    when '5' then 'Lapsed Sample' when '6' then 'Blocked Sample' when '7' then 'Sample Member Two' else 'Sample Member Three' end
  from auth.users;
insert into public.memberships (user_id, stripe_subscription_id, status, current_period_end)
  select id, 'sub_sample_' || right(id::text, 1), case right(id::text, 1) when '5' then 'canceled' else 'active' end, now() + interval '30 days'
  from auth.users where right(id::text, 1) in ('1', '2', '5', '6', '7', '8');
insert into public.community_admin_emails (email) values ('admin@sample.invalid');
insert into public.community_members (user_id, display_name, role, guidelines_at, joined_at, blocked_at, blocked_reason)
  select id, full_name, case right(id::text, 1) when '3' then 'admin' else 'member' end, now() - interval '20 days', now() - interval '20 days',
    case right(id::text, 1) when '6' then now() - interval '1 day' end, case right(id::text, 1) when '6' then 'Sample: posted another member''s story elsewhere' else '' end
  from public.profiles where right(id::text, 1) in ('1', '3', '5', '6', '7', '8');

-- A Zoom call on the next Saturday at 9:00 AM Eastern, and one that already happened.
insert into public.community_events (title, description, starts_at, ends_at, zoom_url, created_by) values
  ('Sample: TransformHER Saturday', 'This is a sample call, so the Zoom link goes to Zoom''s test page. Bring your journal and something to drink.',
   ((private.today() + ((6 - extract(dow from private.today())::int + 7) % 7 + 7))::timestamp + time '09:00') at time zone 'America/New_York',
   ((private.today() + ((6 - extract(dow from private.today())::int + 7) % 7 + 7))::timestamp + time '10:30') at time zone 'America/New_York',
   'https://zoom.us/test', '00000000-0000-4000-8000-000000000003'),
  ('Sample: Book club night', 'A sample of a call that has already happened. Add a recording link and members see a Watch the replay button.',
   now() - interval '9 days', now() - interval '9 days' + interval '1 hour', '', '00000000-0000-4000-8000-000000000003');

insert into public.community_posts (room_id, author_id, title, body, pinned, event_id, created_at)
select r.id, ('00000000-0000-4000-8000-00000000000' || v.who)::uuid, v.title, v.body, v.pinned, v.event_id, now() - v.ago
from (values
  ('start-here', 3, 'Sample: Start here', 'Put your welcome video, what this community is about, and how to get around here. Only admins can post in this room.', true, null, interval '14 days'),
  ('announcements', 3, 'Sample: TransformHER Saturday', 'When you add a call, it can drop here by itself with the join link and the calendar buttons.', false, 1::bigint, interval '5 hours'),
  ('announcements', 3, 'Sample: Welcome in', 'A pinned post stays at the top of the room. Only admins can post in Announcements. Members can comment.', true, null, interval '12 days'),
  ('healing-theme', 7, 'Sample post', 'This is where a member writes about the theme. Other members can heart it, comment, report it, or hide the person who wrote it.', false, null, interval '1 day'),
  ('healing-theme', 8, '', 'A post doesn''t need a title. This one is sample text too.', false, null, interval '2 days'),
  ('readher-room', 7, 'Sample: Chapter one', 'Talk about the reading here. This is sample text.', false, null, interval '3 days'),
  ('the-word-the-work', 8, 'Sample reflection', 'After a member reads this week''s part, she can share what came up for her here. This is sample text.', false, null, interval '6 hours')
) as v(slug, who, title, body, pinned, event_id, ago)
join public.community_rooms r on r.slug = v.slug;

insert into public.community_comments (post_id, author_id, body, created_at)
  select id, '00000000-0000-4000-8000-000000000008', 'Sample comment.', now() - interval '20 hours' from public.community_posts where title = 'Sample post';
insert into public.community_hearts (user_id, post_id)
  select '00000000-0000-4000-8000-000000000008', id from public.community_posts where author_id = '00000000-0000-4000-8000-000000000007';

insert into public.community_messages (room_id, author_id, body, created_at)
select r.id, ('00000000-0000-4000-8000-00000000000' || v.who)::uuid, v.body, now() - v.ago
from (values
  (7, 'Good morning. These first few messages are samples.', interval '3 hours'),
  (8, 'You can reply to one message, heart it, or take your own down.', interval '2 hours 50 minutes'),
  (3, 'Admins show up with a badge like this one, so everybody knows who is hosting.', interval '2 hours 40 minutes'),
  (7, 'Open this page on your phone and your computer, come in as two different people, and watch messages arrive on their own.', interval '20 minutes')
) as v(who, body, ago)
join public.community_rooms r on r.slug = 'her-lounge' order by v.ago desc;
insert into public.community_hearts (user_id, message_id) values
  ('00000000-0000-4000-8000-000000000007', 2), ('00000000-0000-4000-8000-000000000003', 2);
update public.community_rooms set chat_version = 6 where slug = 'her-lounge';

insert into public.community_themes (month, title, intro, scripture, questions) values
  (date_trunc('month', private.today())::date, 'Sample theme: Saying how you really are',
   'This is sample text. Each month you write a short opening here, and members talk about the theme underneath it.',
   '"Trust in him at all times, you people. Pour out your heart before him. God is a refuge for us." Psalm 62:8 (WEB)',
   E'What do you say when somebody asks how you are?\nWho gets the honest answer?\nWhat would you tell God if you didn''t clean it up first?'),
  ((date_trunc('month', private.today()) + interval '1 month')::date, 'Sample: next month''s theme',
   'This one was set early. Members can''t see it until the first of the month, and then it changes over by itself.', '', '');

insert into public.community_books (month, title, author, note, reading_plan, link) values
  (date_trunc('month', private.today())::date, 'The Gifts of Imperfection', 'Brené Brown',
   'Sample entry. This was a pick in the old Circle, used here so the room has something in it.',
   E'Week 1: the introduction (sample)\nWeek 2: the first three guideposts (sample)\nWeek 3: guideposts four to seven (sample)\nWeek 4: finish, then book club on Zoom (sample)', '');

insert into public.community_topics (title, summary, starts_on, ends_on, published) values
  ('Sample topic: Naming what you feel',
   'A sample to show the format, written by Claude and not by Jazmine. One topic runs for a few weeks, and each part opens on the day you pick.',
   private.today() - 2, private.today() + 19, true);
insert into public.community_topic_parts (topic_id, title, opens_on, scripture_ref, scripture_text, the_word, the_work, practice, journal, sources) values
  (1, 'Pour it out', private.today() - 2, 'Psalm 62:8 (World English Bible)',
   'Trust in him at all times, you people. Pour out your heart before him. God is a refuge for us.',
   E'David doesn''t say to tidy your heart up and then bring it. He says to pour it out. The Hebrew verb is shaphak, and it''s an ordinary word for tipping out a container until it''s empty.\n\nHannah uses the same verb in 1 Samuel 1:15. Eli sees her lips moving and thinks she''s drunk, and she tells him she has been pouring out her soul before the Lord. She was specific with God about what hurt, and she did it before anything in her life had changed.\n\nBoth of them put words to it, out loud, to Someone they trusted.',
   E'In 2007 a team at UCLA put 30 adults in a brain scanner and showed them faces with strong emotions on them. Sometimes people picked a word for the emotion, like "angry" or "scared." Other times they did something else with the same kind of picture, like picking a name for the person.\n\nWhen they named the emotion, the amygdala, which helps the brain react to threat, was less active. A part of the front of the brain that helps with control was more active.\n\nThis was a small study, and people were naming the feeling on a stranger''s face, not their own. It doesn''t show that naming a feeling heals it. It does give us a reason to take the words seriously.',
   'Once a day this week, stop and finish this sentence out loud: "Right now I feel ______ about ______." Use one plain feeling word. Then say the same sentence to God.',
   'What feeling have I been calling "fine" or "tired"? What is the more honest word for it?',
   E'Lieberman and others, "Putting Feelings Into Words," Psychological Science, 2007 https://sites.lifesci.ucla.edu/psych-sanlab/wp-content/uploads/sites/31/2016/03/Lieberman_2007_PsychScience.pdf\nScripture: World English Bible, public domain'),
  (1, 'Sample part two', private.today() + 5, '', '', 'Sample text. Members only see the day this part opens until that day comes.', '', '', '', '');

insert into public.community_resources (title, description, kind, url) values
  ('Sample worksheet', 'Put a link to a file, a video or a recording here. This sample opens a blank example page.', 'worksheet', 'https://example.com/');

insert into public.community_reports (reporter_id, target_kind, target_id, target_author, snapshot, reason, note, created_at)
  select '00000000-0000-4000-8000-000000000008', 'post', id, author_id, body, 'other', 'Sample report, so you can see what one looks like.', now() - interval '4 hours'
  from public.community_posts where title = 'Sample: Chapter one';

insert into public.community_threads (first_id, second_id, started_by, version, last_at, first_read_at) values
  ('00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000007', '00000000-0000-4000-8000-000000000007', 1, now() - interval '2 hours', now() - interval '1 day');
insert into public.community_dms (thread_id, author_id, body, created_at) values
  (1, '00000000-0000-4000-8000-000000000007', 'This is a sample private message. Admins can''t see it unless one of the two people reports it.', now() - interval '2 hours');
insert into public.community_notices (user_id, actor_id, kind, post_id, created_at)
  select '00000000-0000-4000-8000-000000000001', author_id, 'announcement', id, created_at from public.community_posts where event_id is not null;
