-- 024: Redesign section 3 — legal pages (/privacy, /terms) and the Work index (/work). Additive only.
-- Legal body convention: "## Heading" starts a heading, blank line = new paragraph, single newline = line break,
-- "- item" lines form a list, **bold**, *italic*, [label](href).

create table if not exists public.legal_pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  eyebrow text,
  last_updated date not null default current_date,
  body text not null default '',
  seo_title text, seo_description text,
  breadcrumb_home_label text default 'Home',
  cta_eyebrow text, cta_heading text, cta_lead text,
  cta_primary_label text, cta_primary_href text,
  cta_secondary_label text, cta_secondary_href text, cta_secondary_new_tab boolean not null default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists public.work_page (
  id uuid primary key default gen_random_uuid(),
  seo_title text, seo_description text,
  breadcrumb_home_label text, breadcrumb_label text,
  eyebrow text, heading text, sub text,
  featured_badge_label text, read_label text, walkthrough_label text, website_label text,
  more_eyebrow text, more_heading text, more_lead text,
  finder_eyebrow text, finder_heading text, finder_lead text,
  demos_eyebrow text, demos_heading text, demos_lead text,
  cta_eyebrow text, cta_heading text, cta_lead text,
  cta_primary_label text, cta_primary_href text,
  cta_secondary_label text, cta_secondary_href text, cta_secondary_new_tab boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.work_stats (
  id uuid primary key default gen_random_uuid(),
  value text not null, label text not null,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.work_more_items (
  id uuid primary key default gen_random_uuid(),
  tag text, title text not null,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.work_finders (
  id uuid primary key default gen_random_uuid(),
  kicker text, title text not null, text text, link_label text, href text not null,
  sort_order integer not null default 0, published boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

alter table public.projects
  add column if not exists work_slot text check (work_slot in ('featured','case')),
  add column if not exists work_sort integer not null default 0,
  add column if not exists work_kicker text,
  add column if not exists work_visual_title text,
  add column if not exists work_visual_text text,
  add column if not exists work_client text,
  add column if not exists work_meta text,
  add column if not exists work_title text,
  add column if not exists work_goal text,
  add column if not exists work_built text,
  add column if not exists work_result text,
  add column if not exists work_metrics jsonb,
  add column if not exists work_chips text[] not null default '{}',
  add column if not exists work_badges text[] not null default '{}',
  add column if not exists work_walkthrough_url text,
  add column if not exists work_website_url text,
  add column if not exists work_image_url text,
  add column if not exists work_image_alt text;

do $$
declare t text;
begin
  foreach t in array array['work_page'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon using (true)', 'Public read '||t, t); exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
  foreach t in array array['legal_pages','work_stats','work_more_items','work_finders'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon using (published = true)', 'Public read published '||t, t); exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
end $$;
