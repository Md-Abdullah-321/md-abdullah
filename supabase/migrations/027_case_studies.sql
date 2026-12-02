-- 027: Redesign section 4 — case-study detail pages (/work/[slug]). Additive only.
--
-- case_study_page      singleton: shared template copy (labels, prev/next, sidebar CTA, "keep exploring").
-- case_studies         one row per project (project_id unique): hero, video, KPIs, snapshot, SEO.
-- case_study_sections  ordered sections of a study (eyebrow + heading, "*em*" marks the green italic).
-- case_study_blocks    ordered blocks inside a section; `kind` + `content` jsonb:
--   paragraph     {"text": "inline text; **bold**, *italic*, [label](href)"}
--   note          {"text": "small muted note"}
--   pull          {"text": "pull quote"}
--   states        {"items": ["numbered chip", ...]}
--   figure        {"image_url": "...", "alt": "...", "caption": "..."}
--   flow          {"label": "...", "nodes": ["step", ...], "branch_label": "...",
--                  "branches": [{"node": "...", "kind": "out|sold|", "next": "..."}]}
--   before_after  {"before_title": "...", "before_items": [...], "after_title": "...", "after_items": [...]}
--                 (empty before_items => single "after" column)
--   proof         {"context": "...", "paragraphs": ["..."], "name": "...", "role": "...",
--                  "initials": "SV", "source": "Upwork review", "rating": 5}

create table if not exists public.case_study_page (
  id uuid primary key default gen_random_uuid(),
  case_label text,
  crumb_home_label text,
  crumb_work_label text,
  crumb_work_href text,
  video_kicker text,
  video_play_label text,
  snapshot_title text,
  label_client text, label_category text, label_role text, label_built_with text, label_video text,
  video_link_label text,
  side_cta_title text, side_cta_default_text text, side_cta_label text, side_cta_href text,
  prev_label text, next_label text,
  more_eyebrow text, more_heading text,
  back_label text, back_href text,
  updated_at timestamptz not null default now()
);

create table if not exists public.case_studies (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects(id) on delete cascade,
  published boolean not null default true,
  crumb_label text,
  badges text[] not null default '{}',
  headline text not null,
  intro text,
  video_url text,
  video_poster_url text,
  video_title text,
  video_note text,
  video_embed_title text,
  kpis jsonb not null default '[]'::jsonb,
  snapshot_client text, snapshot_category text, snapshot_role text,
  built_with text[] not null default '{}',
  side_cta_text text,
  seo_title text, seo_description text, og_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.case_study_sections (
  id uuid primary key default gen_random_uuid(),
  case_study_id uuid not null references public.case_studies(id) on delete cascade,
  sort_order integer not null default 0,
  eyebrow text,
  heading text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists case_study_sections_study_idx on public.case_study_sections (case_study_id, sort_order);

create table if not exists public.case_study_blocks (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references public.case_study_sections(id) on delete cascade,
  sort_order integer not null default 0,
  kind text not null check (kind in ('paragraph','note','pull','states','figure','flow','before_after','proof')),
  content jsonb not null default '{}'::jsonb,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists case_study_blocks_section_idx on public.case_study_blocks (section_id, sort_order);

alter table public.case_study_page enable row level security;
alter table public.case_studies enable row level security;
alter table public.case_study_sections enable row level security;
alter table public.case_study_blocks enable row level security;

do $$
declare t text;
begin
  begin create policy "Public read case_study_page" on public.case_study_page for select to anon using (true); exception when duplicate_object then null; end;
  begin create policy "Public read published case_studies" on public.case_studies for select to anon using (published = true); exception when duplicate_object then null; end;
  begin create policy "Public read published case_study_sections" on public.case_study_sections for select to anon
    using (published = true and exists (select 1 from public.case_studies c where c.id = case_study_id and c.published = true)); exception when duplicate_object then null; end;
  begin create policy "Public read published case_study_blocks" on public.case_study_blocks for select to anon
    using (published = true and exists (select 1 from public.case_study_sections s join public.case_studies c on c.id = s.case_study_id
                                        where s.id = section_id and s.published = true and c.published = true)); exception when duplicate_object then null; end;
  foreach t in array array['case_study_page','case_studies','case_study_sections','case_study_blocks'] loop
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
end $$;
