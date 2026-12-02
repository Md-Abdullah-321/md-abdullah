-- 029: Sentinel S3 review fixes. Additive only.
-- cookie_consent: editable cookie banner copy (GA4/GTM only load after "Accept").
-- not_found_page: editable branded 404 copy.
-- legal_pages: optional governing-law section (empty = not shown), own og:image per legal page.
-- work_page: own og:image. site_shell: editable breadcrumb aria-label.

create table if not exists public.cookie_consent (
  id uuid primary key default gen_random_uuid(),
  enabled boolean not null default true,
  heading text,
  body text,
  accept_label text,
  decline_label text,
  policy_label text,
  policy_href text,
  settings_label text,
  updated_at timestamptz not null default now()
);

create table if not exists public.not_found_page (
  id uuid primary key default gen_random_uuid(),
  seo_title text,
  eyebrow text,
  heading text,
  body text,
  primary_label text, primary_href text,
  secondary_label text, secondary_href text,
  updated_at timestamptz not null default now()
);

alter table public.legal_pages
  add column if not exists governing_law_heading text,
  add column if not exists governing_law_body text,
  add column if not exists og_image_url text;
alter table public.work_page add column if not exists og_image_url text;
alter table public.site_shell add column if not exists label_breadcrumb text;

do $$
declare t text;
begin
  foreach t in array array['cookie_consent','not_found_page'] loop
    execute format('alter table public.%I enable row level security', t);
    begin execute format('create policy %I on public.%I for select to anon using (true)', 'Public read '||t, t); exception when duplicate_object then null; end;
    begin execute format('create policy %I on public.%I for all to authenticated using (true) with check (true)', 'Admin full access to '||t, t); exception when duplicate_object then null; end;
  end loop;
end $$;

insert into public.cookie_consent (heading, body, accept_label, decline_label, policy_label, policy_href, settings_label)
select 'Cookies', 'I use Google Tag Manager and Google Analytics to see how this site is used. They only load if you accept. Details are in the [Privacy Policy](/privacy).', 'Accept', 'Decline', 'Privacy Policy', '/privacy', 'Cookie settings'
where not exists (select 1 from public.cookie_consent);

insert into public.not_found_page (seo_title, eyebrow, heading, body, primary_label, primary_href, secondary_label, secondary_href)
select 'Page not found | Md Abdullah', '404', 'This page *doesn''t exist.*', 'The link may be old, or the page may have moved. Here are two places to start from.', 'Back to the home page', '/', 'See my work', '/work'
where not exists (select 1 from public.not_found_page);

update public.site_shell set label_breadcrumb = 'Breadcrumb' where label_breadcrumb is null;

update public.site_shell set label_breadcrumb = 'Breadcrumb' where label_breadcrumb is null;
