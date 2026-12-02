-- 019: Redesign section 1 — site shell (header/footer), nav links, home hero, stat strip.
-- Additive only: new tables + RLS. Does not alter or delete existing tables/rows.
-- Text convention for editable copy: *text* = serif green emphasis, **text** = bold.

create table if not exists public.site_shell (
  id uuid primary key default gen_random_uuid(),
  brand_mark text not null default 'MA',
  brand_name text not null default 'Md Abdullah',
  skip_link_label text not null default 'Skip to content',
  header_cta_label text not null default 'Book a free call',
  header_cta_href text not null default '/#contact',
  menu_button_label text not null default 'Menu',
  footer_tagline text,
  footer_pages_heading text not null default 'Pages',
  footer_elsewhere_heading text not null default 'Elsewhere',
  footer_contact_heading text not null default 'Contact',
  footer_location text,
  footer_copyright text,
  sticky_primary_label text,
  sticky_primary_href text,
  sticky_secondary_label text,
  sticky_secondary_href text,
  updated_at timestamptz not null default now()
);

create table if not exists public.nav_links (
  id uuid primary key default gen_random_uuid(),
  area text not null check (area in ('header','footer_pages','footer_elsewhere','footer_contact','footer_legal')),
  label text not null,
  href text not null,
  open_in_new_tab boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists nav_links_area_sort_idx on public.nav_links(area, sort_order);

create table if not exists public.home_hero (
  id uuid primary key default gen_random_uuid(),
  pill_text text,
  headline text not null,
  subheading text,
  primary_cta_label text,
  primary_cta_href text,
  secondary_cta_label text,
  secondary_cta_href text,
  secondary_cta_new_tab boolean not null default true,
  avatar_url text,
  avatar_alt text,
  proof_line_1 text,
  proof_line_2 text,
  audience_note text,
  video_eyebrow text,
  video_title text,
  video_caption text,
  video_poster_url text,
  video_embed_url text,
  video_iframe_title text,
  video_play_label text,
  video_note_text text,
  video_note_link_label text,
  video_note_link_href text,
  stats_aria_label text not null default 'Track record',
  trust_testimonial_id uuid references public.testimonials(id) on delete set null,
  trust_quote text,
  trust_attribution text,
  updated_at timestamptz not null default now()
);

create table if not exists public.home_stats (
  id uuid primary key default gen_random_uuid(),
  value text not null,
  label text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_shell enable row level security;
alter table public.nav_links enable row level security;
alter table public.home_hero enable row level security;
alter table public.home_stats enable row level security;

do $$ begin
  create policy "Public read site_shell" on public.site_shell for select to anon using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin full access to site_shell" on public.site_shell for all to authenticated using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Public read published nav_links" on public.nav_links for select to anon using (published = true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin full access to nav_links" on public.nav_links for all to authenticated using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Public read home_hero" on public.home_hero for select to anon using (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin full access to home_hero" on public.home_hero for all to authenticated using (true) with check (true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Public read published home_stats" on public.home_stats for select to anon using (published = true);
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin full access to home_stats" on public.home_stats for all to authenticated using (true) with check (true);
exception when duplicate_object then null; end $$;
