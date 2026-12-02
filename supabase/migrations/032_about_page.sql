-- 032: Redesign — About page (/about). Additive only.
--
-- about_page   singleton: every heading, label, CTA, video and image field on the page.
-- about_items  ordered rows grouped by `kind`:
--   stat        title = value ("*em*" = green italic), body = label
--   meta        title = hero meta line ("**bold**")
--   timeline    title, kicker (small line), body
--   automate    title (list item under "I automate")
--   leave       title (list item under "I leave with your team")
--   step        title, body
--   background  title (bold line), kicker (small label), body (detail line)

create table if not exists public.about_page (
  id uuid primary key default gen_random_uuid(),
  seo_title text,
  seo_description text,
  og_image_url text,
  breadcrumb_label text,
  eyebrow text,
  heading text,
  sub text,
  hero_cta_primary_label text,
  hero_cta_primary_href text,
  hero_cta_secondary_label text,
  hero_cta_secondary_href text,
  portrait_url text,
  portrait_alt text,
  portrait_tag_name text,
  portrait_tag_role text,
  stats_aria_label text,
  timeline_eyebrow text,
  timeline_heading text,
  timeline_lead text,
  think_eyebrow text,
  think_heading text,
  think_lead text,
  think_body text,
  think_automate_heading text,
  think_leave_heading text,
  process_eyebrow text,
  process_heading text,
  process_lead text,
  video_section_eyebrow text,
  video_section_heading text,
  video_section_lead text,
  video_eyebrow text,
  video_title text,
  video_caption text,
  video_embed_url text,
  video_iframe_title text,
  video_play_label text,
  video_poster_url text,
  background_eyebrow text,
  background_heading text,
  background_note text,
  tools_label text,
  tools_body text,
  cta_eyebrow text,
  cta_heading text,
  cta_lead text,
  cta_primary_label text,
  cta_primary_href text,
  cta_secondary_label text,
  cta_secondary_href text,
  hero_cta_secondary_new_tab boolean not null default true,
  cta_secondary_new_tab boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.about_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('stat','meta','timeline','automate','leave','step','background')),
  title text not null,
  kicker text,
  body text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists about_items_kind_sort on public.about_items (kind, sort_order);

alter table public.about_page enable row level security;
alter table public.about_items enable row level security;
do $$
begin
  begin create policy "Public read about_page" on public.about_page for select to anon using (true); exception when duplicate_object then null; end;
  begin create policy "Public read published about_items" on public.about_items for select to anon using (published = true); exception when duplicate_object then null; end;
  begin create policy "Admin full access to about_page" on public.about_page for all to authenticated using (true) with check (true); exception when duplicate_object then null; end;
  begin create policy "Admin full access to about_items" on public.about_items for all to authenticated using (true) with check (true); exception when duplicate_object then null; end;
end $$;

insert into public.about_page (seo_title, seo_description, breadcrumb_label, eyebrow, heading, sub, hero_cta_primary_label, hero_cta_primary_href, hero_cta_secondary_label, hero_cta_secondary_href, portrait_url, portrait_alt, portrait_tag_name, portrait_tag_role, stats_aria_label, timeline_eyebrow, timeline_heading, timeline_lead, think_eyebrow, think_heading, think_lead, think_body, think_automate_heading, think_leave_heading, process_eyebrow, process_heading, process_lead, video_section_eyebrow, video_section_heading, video_section_lead, video_eyebrow, video_title, video_caption, video_embed_url, video_iframe_title, video_play_label, video_poster_url, background_eyebrow, background_heading, background_note, tools_label, tools_body, cta_eyebrow, cta_heading, cta_lead, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href)
select 'About', 'Md Abdullah is a GoHighLevel and AI automation specialist based in Dhaka, helping agencies and small businesses in the US, the UK and Australia stop losing leads between their tools.', 'About', 'About', 'The person who *sets it up for you.*', 'I''m Md Abdullah, a GoHighLevel and AI automation specialist based in Dhaka. For 3+ years I''ve helped agencies and small businesses in the US, the UK and Australia stop losing leads in the gaps between their tools.', 'Book a free call', '/contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a', '/images/redesign/about-portrait.jpg', 'Md Abdullah', 'Md Abdullah', 'GoHighLevel & AI automation specialist', 'Upwork track record', 'How I got here', 'From software engineering to *systems that run themselves.*', 'I started as a software engineer, then moved into GoHighLevel and AI automation for real businesses. I now work independently, Top Rated on Upwork.', 'How I think', 'Automation is not about automating *everything.*', 'The best systems take the repetitive work off your plate, so your team can spend time on the conversations and decisions that actually need a person.', 'I start by understanding how the business already runs. Sometimes the answer is a CRM workflow. Sometimes it''s connecting two tools. Sometimes it''s a small piece of custom software. And sometimes the best answer is to leave something alone.', 'I automate', 'I leave with your team', 'How it works', 'Simple, clear *and no jargon.*', 'You stay in the loop at every step, in plain English.', 'Meet me first', 'A short introduction, *straight to the point.*', 'Who I am, what I do and how I work, with a few clips of real builds.', 'Start here', 'Meet Md: *what I build* and how it helps', 'A short introduction to who I am and how I work.', 'https://cap.so/embed/mqtf291b8cnr3ma?autoplay=1', 'Introduction: who Md is and what he builds', 'Play the introduction video', '/images/redesign/about-intro-poster.jpg', 'Background', 'Study & *languages.*', null, 'Tools I use', 'GoHighLevel, ElevenLabs, OpenAI, n8n, Make, Zapier, Twilio, Mailgun, REST APIs and webhooks, Node.js, React, Next.js, PHP and Laravel. When the no-code tools stop, I write the code.', 'Let''s talk', 'Ready to stop *missing leads?*', 'Tell me what''s slipping through. The first 30-minute call is free, and I''ll tell you what I''d automate first.', 'Book a free call', '/contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a'
where not exists (select 1 from public.about_page);

insert into public.about_items (kind, title, kicker, body, sort_order)
select * from (values
  ('stat', '*Top* Rated', null, 'Upwork badge', 1),
  ('stat', '100%', null, 'Job Success score', 2),
  ('stat', '4.9*★*', null, 'from 20 client reviews', 3),
  ('stat', '603', null, 'hours worked on Upwork', 4),
  ('stat', '54', null, 'projects completed, on and off Upwork', 5),
  ('meta', '**Top Rated** on Upwork', null, null, 1),
  ('meta', '**4.9** from 20 reviews', null, null, 2),
  ('meta', '**Bengali · English · Arabic**', null, null, 3),
  ('timeline', 'AttoExa Solutions', 'Software Engineer', 'A software engineering role, before I moved into CRM and automation work.', 1),
  ('timeline', 'Independent, on Upwork', 'Top Rated · 100% Job Success', '54 projects completed for agencies and small businesses, on and off Upwork. On Upwork: Top Rated, 4.9 from 20 reviews and 603 hours.', 2),
  ('timeline', 'Direct clients, including Aptoro', 'Outside Upwork · $15/hr', 'Work for clients such as Ardy at Aptoro outside Upwork. Direct work is $15/hr; on Upwork it is $17.25/hr.', 3),
  ('automate', 'Routine follow-ups', null, null, 1),
  ('automate', 'Moving data between tools', null, null, 2),
  ('automate', 'Notifications and reminders', null, null, 3),
  ('automate', 'Record keeping and updates', null, null, 4),
  ('automate', 'Assigning and routing leads', null, null, 5),
  ('leave', 'Relationship conversations', null, null, 1),
  ('leave', 'Complex judgement calls', null, null, 2),
  ('leave', 'Exceptions and edge cases', null, null, 3),
  ('leave', 'Strategic decisions', null, null, 4),
  ('leave', 'Creative problem solving', null, null, 5),
  ('step', 'A short call', null, 'You tell me where leads, calls or bookings are getting lost today.', 1),
  ('step', 'A clear plan', null, 'I map what to automate first and what it will take, before any work starts.', 2),
  ('step', 'Build and test', null, 'I build it in your accounts and test it end to end, so it works when it goes live.', 3),
  ('step', 'Handover', null, 'You get a walkthrough so your team knows how it works, and I''m around after launch for questions.', 4),
  ('background', 'BSc Computer Science, in progress', 'Now studying', 'Canadian University of Bangladesh', 1),
  ('background', 'Diploma in Computer Science', 'Completed', 'Tangail Polytechnic Institute', 2),
  ('background', 'Bengali · English · Arabic', 'Languages', 'Native · Fluent · Conversational', 3)
) as v(kind,title,kicker,body,sort_order)
where not exists (select 1 from public.about_items);
