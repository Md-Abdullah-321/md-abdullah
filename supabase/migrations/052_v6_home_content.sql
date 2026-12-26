-- 052: v6 landing page content (single JSONB row, editable from /admin).
-- Additive only: creates the table, enables RLS, seeds the default row.
-- Also allows SVG uploads in the public site-images bucket.

create table if not exists public.v6_home_content (
  id text primary key default 'default',
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.v6_home_content enable row level security;

drop policy if exists "Public read v6_home_content" on public.v6_home_content;
create policy "Public read v6_home_content"
  on public.v6_home_content for select to anon, authenticated
  using (true);

drop policy if exists "Admin full access v6_home_content" on public.v6_home_content;
create policy "Admin full access v6_home_content"
  on public.v6_home_content for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.v6_home_content (id, content)
values ('default', '{}'::jsonb)
on conflict (id) do nothing;

update storage.buckets
set allowed_mime_types = array[
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml'
]::text[]
where id = 'site-images';
