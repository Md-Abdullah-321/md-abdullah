-- 044: Conversion upgrades (additive). Booking, case-study results strip, voice-AI demo, proof bar,
-- service pages, availability. Everything editable in /admin. Anything not verifiable is left NULL/empty and
-- the public site hides it until it is filled.

-- 1. Booking ----------------------------------------------------------------------------------------------
-- site_settings.booking_url already exists (NULL). When it is set, the "Book a free call" CTAs use it.
alter table public.site_settings
  add column if not exists booking_embed_enabled boolean not null default false,
  add column if not exists booking_embed_height integer not null default 680 check (booking_embed_height between 300 and 2000),
  add column if not exists booking_embed_title text not null default 'Pick a time for a free 30-minute call',
  add column if not exists booking_new_tab boolean not null default true;

-- 6. Availability (Md works weekdays; asleep 00:00–08:00 Asia/Dhaka) ----------------------------------------
create table if not exists public.availability_settings (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default true,
  timezone text not null default 'Asia/Dhaka',
  weekdays integer[] not null default '{1,2,3,4,5}',      -- ISO: 1 = Monday … 7 = Sunday, in `timezone`
  start_time text not null default '08:00' check (start_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
  end_time text not null default '24:00' check (end_time ~ '^(([01][0-9]|2[0-3]):[0-5][0-9]|24:00)$'),
  prefix text not null default 'Usually available',
  suffix text not null default 'your time',
  fallback_timezone text not null default 'America/New_York',
  fallback_label text not null default 'US Eastern',
  updated_at timestamptz not null default now()
);
insert into public.availability_settings (id) values (1) on conflict (id) do nothing;

-- 2. Case-study results strip ------------------------------------------------------------------------------
alter table public.case_studies
  add column if not exists results_heading text,
  add column if not exists results jsonb not null default '[]'::jsonb;   -- [{value, label}] 0–3 items; hidden when empty
-- Only a number that already appears in the study's own content is pre-filled.
update public.case_studies c set
  results = '[{"value":"2,000+","label":"enrollments in individual appointment automations (from the live workflow data)"}]'::jsonb
from public.projects p
where p.id = c.project_id and p.slug = 'american-life-insurance-lead-appointment-automation' and c.results = '[]'::jsonb;

-- 3. Voice-AI demo (ships OFF) ------------------------------------------------------------------------------
create table if not exists public.voice_demo (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default false,
  show_on_home boolean not null default true,
  show_on_services boolean not null default true,
  agent_id text,                     -- ElevenLabs agent id (public widget); empty = no live agent
  audio_url text,                    -- fallback: a recorded sample (mp3/m4a/ogg)
  audio_caption text,
  eyebrow text not null default 'Voice AI demo',
  heading text not null default 'Talk to a *voice agent* I built',
  intro text not null default 'This is the kind of ElevenLabs voice agent I set up for businesses: it answers, asks the right questions and books the next step. Try it in your browser.',
  note text not null default 'The demo runs on ElevenLabs. Your microphone is only used while the call is open; please don''t share sensitive information.',
  start_label text not null default 'Start the demo call',
  updated_at timestamptz not null default now()
);
insert into public.voice_demo (id) values (1) on conflict (id) do nothing;

-- 4. Proof bar (near the top of the home page) ---------------------------------------------------------------
create table if not exists public.proof_bar (
  id integer primary key default 1 check (id = 1),
  enabled boolean not null default true,
  aria_label text not null default 'Track record',
  upwork_badge text,                 -- e.g. 'Top Rated' (verified via the Upwork API)
  upwork_job_success text,           -- e.g. '100%' (verified via the Upwork API)
  upwork_rating text,                -- e.g. '4.9' — the Upwork API does not return the star average
  upwork_reviews text,               -- e.g. '20'
  upwork_url text,
  upwork_link_label text not null default 'See my Upwork profile',
  projects_completed text,
  projects_label text not null default 'projects completed',
  years_experience text,
  years_label text not null default 'years building on GoHighLevel',
  show_testimonials boolean not null default true,
  testimonials_limit integer not null default 3 check (testimonials_limit between 0 and 6),
  updated_at timestamptz not null default now()
);
insert into public.proof_bar (id, upwork_badge, upwork_job_success, upwork_rating, upwork_reviews, upwork_url, projects_completed, years_experience)
select 1, 'Top Rated', '100%', '4.9', '20', s.link_upwork, '54', '3+'
from public.site_settings s limit 1
on conflict (id) do nothing;
alter table public.testimonials add column if not exists show_in_proof_bar boolean not null default false;
update public.testimonials set show_in_proof_bar = true
where published and client_name in ('Samantha Venegas', 'Chris Cantell', 'Greg Pitre') and show_in_proof_bar = false;

-- 5. Service pages -------------------------------------------------------------------------------------------
create table if not exists public.services_index (
  id integer primary key default 1 check (id = 1),
  eyebrow text not null default 'Services',
  headline text not null default 'What I *build* for you',
  intro text,
  cta_heading text,
  cta_body text,
  cta_label text not null default 'Book a free call',
  seo_title text,
  seo_description text,
  og_image_url text,
  updated_at timestamptz not null default now()
);
insert into public.services_index (id) values (1) on conflict (id) do nothing;

create table if not exists public.service_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  published boolean not null default true,
  sort_order integer not null default 0,
  nav_label text not null,
  card_summary text,
  eyebrow text,
  headline text not null,
  intro text,
  starting_at_price text,            -- e.g. '$500' — EMPTY until Md sets it; the price block is hidden when empty
  price_note text,
  who_for text[] not null default '{}',
  deliverables text[] not null default '{}',
  process jsonb not null default '[]'::jsonb,   -- [{title, body}]
  faqs jsonb not null default '[]'::jsonb,      -- [{q, a}]; a question with an empty answer is hidden
  tools text[] not null default '{}',
  related_case_slugs text[] not null default '{}',
  cta_heading text,
  cta_body text,
  cta_label text not null default 'Book a free call',
  seo_title text,
  seo_description text,
  og_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Home layout: two new sections (proof bar right after the hero; voice demo after the demos).
update public.home_layout set sort_order = sort_order * 10 where sort_order < 100;
insert into public.home_layout (key, label, sort_order, visible) values
  ('proof_bar', 'Proof bar', 15, true),
  ('voice_demo', 'Voice AI demo', 45, true)
on conflict (key) do nothing;

-- RLS: public read, admin write (is_admin from 040) -----------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['availability_settings','voice_demo','proof_bar','services_index','service_pages'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon, authenticated using (true)', 'Public read '||t, t);
    exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', 'Admin full access to '||t, t);
    exception when duplicate_object then null; end;
  end loop;
end $$;
