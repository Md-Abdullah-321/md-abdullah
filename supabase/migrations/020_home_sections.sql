-- 020: Redesign section 2 — landing sections below the hero.
-- Additive only: new tables + new nullable columns on projects/testimonials. No existing column/row is altered or removed.
-- Text convention for editable copy: *text* = serif green emphasis, **text** = bold, [label](href) = link (where noted).

create table if not exists public.home_section_heads (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key in ('problems','demos','services','work','reviews','process','faq','contact')),
  eyebrow text, heading text, lead text,
  body_title text, body_text text,
  cta_label text, cta_href text,
  link_label text, link_href text, link_note text,
  note_text text,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.home_problems (
  id uuid primary key default gen_random_uuid(),
  tag text not null, title text not null, text text, fix text,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_demos (
  id uuid primary key default gen_random_uuid(),
  tag text, thumb_title text, title text not null, description text,
  href text not null,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_services (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'main' check (kind in ('main','also')),
  icon text not null default 'mic',
  title text not null, outcome text, description text,
  bullets text[] not null default '{}',
  built_with text,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_process_steps (
  id uuid primary key default gen_random_uuid(),
  title text not null, text text,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null, answer text,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_about (
  id uuid primary key default gen_random_uuid(),
  image_url text, image_alt text, tag_name text, tag_label text,
  body text,                       -- paragraphs separated by a blank line
  link_label text, link_href text,
  tools_title text, tools_text text,
  updated_at timestamptz not null default now()
);

create table if not exists public.home_about_facts (
  id uuid primary key default gen_random_uuid(),
  label text not null, value text not null, note text,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_contact (
  id uuid primary key default gen_random_uuid(),
  email_row_text text, email_row_address text,
  form_heading text, form_intro text,
  name_label text, name_placeholder text,
  email_label text, email_placeholder text,
  message_label text, message_placeholder text,
  consent_text text,               -- supports [label](href) links
  submit_label text, success_message text, form_note text,
  updated_at timestamptz not null default now()
);

create table if not exists public.home_contact_ways (
  id uuid primary key default gen_random_uuid(),
  icon text not null default 'mail',
  title text not null, description text, href text not null,
  new_tab boolean not null default false, is_primary boolean not null default false,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.home_contact_rates (
  id uuid primary key default gen_random_uuid(),
  value text not null, label text not null,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- Additive columns on existing tables (all nullable / defaulted).
alter table public.projects
  add column if not exists card_image_url text,
  add column if not exists card_image_alt text,
  add column if not exists card_category text,
  add column if not exists card_title text,
  add column if not exists card_goal text,
  add column if not exists card_built text,
  add column if not exists card_result text,
  add column if not exists card_metrics jsonb,          -- [{"value":"2,000+","label":"enrollments"}]
  add column if not exists card_summary text,
  add column if not exists home_slot text check (home_slot in ('featured','more')),
  add column if not exists home_sort integer not null default 0;

alter table public.testimonials
  add column if not exists source_label text,
  add column if not exists home_excerpt text,
  add column if not exists home_featured boolean not null default false,
  add column if not exists show_on_home boolean not null default false,
  add column if not exists home_sort integer not null default 0,
  add column if not exists avatar_initials text,
  add column if not exists rating integer not null default 5 check (rating between 1 and 5);

do $$
declare t text;
begin
  foreach t in array array['home_section_heads','home_about','home_contact'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon using (true)', 'Public read '||t, t); exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
  foreach t in array array['home_problems','home_demos','home_services','home_process_steps','home_faqs','home_about_facts','home_contact_ways','home_contact_rates'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon using (published = true)', 'Public read published '||t, t); exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
end $$;
