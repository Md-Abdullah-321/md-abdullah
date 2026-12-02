-- 037: Close the remaining hard-coded gaps so they are editable from /admin. Additive only.
-- Seeded with the exact values that used to live in code, so nothing on the public site changes.

-- Site-wide breadcrumb root label + structured-data (JSON-LD) fields.
alter table public.site_shell
  add column if not exists label_breadcrumb_home text,
  add column if not exists person_job_title text,
  add column if not exists person_knows_about text[] not null default '{}',
  add column if not exists person_area_served text[] not null default '{}',
  add column if not exists project_jsonld_about text;
update public.site_shell set
  label_breadcrumb_home = coalesce(label_breadcrumb_home, 'Home'),
  person_job_title = coalesce(person_job_title, 'GoHighLevel & AI automation specialist'),
  person_knows_about = case when coalesce(array_length(person_knows_about, 1), 0) = 0
    then array['GoHighLevel','Business process automation','CRM integrations','n8n','AI voice agents'] else person_knows_about end,
  person_area_served = case when coalesce(array_length(person_area_served, 1), 0) = 0
    then array['US','GB','AU'] else person_area_served end,
  project_jsonld_about = coalesce(project_jsonld_about, 'Business process automation');

-- About portrait dimensions (used for next/image width/height).
alter table public.about_page
  add column if not exists portrait_width integer not null default 460,
  add column if not exists portrait_height integer not null default 575;

-- Home page section order and visibility.
create table if not exists public.home_layout (
  key text primary key,
  label text not null,
  sort_order integer not null default 0,
  visible boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.home_layout (key, label, sort_order) values
  ('hero', 'Hero', 1),
  ('trust', 'Trust strip', 2),
  ('problems', 'Problems', 3),
  ('demos', 'Demos', 4),
  ('services', 'Services', 5),
  ('case_studies', 'Case studies', 6),
  ('reviews', 'Reviews', 7),
  ('process', 'Process', 8),
  ('faq', 'FAQ', 9),
  ('about', 'About', 10),
  ('contact', 'Contact', 11)
on conflict (key) do nothing;
alter table public.home_layout enable row level security;
do $$
begin
  begin create policy "Public read home_layout" on public.home_layout for select to anon using (true); exception when duplicate_object then null; end;
  begin create policy "Admin full access to home_layout" on public.home_layout for all to authenticated using (true) with check (true); exception when duplicate_object then null; end;
end $$;
