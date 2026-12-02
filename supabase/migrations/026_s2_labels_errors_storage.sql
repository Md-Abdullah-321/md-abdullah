-- 026: Section 2 review fixes (additive): editable shared labels, editable form error text, image storage bucket.
alter table public.site_shell
  add column if not exists label_goal text not null default 'The goal',
  add column if not exists label_built text not null default 'What I built',
  add column if not exists label_result text not null default 'Result',
  add column if not exists label_read_case text not null default 'Read the case study',
  add column if not exists label_for text not null default 'for',
  add column if not exists label_built_with text not null default 'Built with:',
  add column if not exists label_new_tab text not null default '(opens in a new tab)',
  add column if not exists label_stars text not null default '{n} out of 5 stars';

alter table public.home_contact
  add column if not exists error_name_required text not null default 'Name is required.',
  add column if not exists error_email_required text not null default 'Email is required.',
  add column if not exists error_email_invalid text not null default 'Please enter a valid email address.',
  add column if not exists error_message_required text not null default 'Please describe what you''re trying to improve.',
  add column if not exists error_consent_required text not null default 'Please tick the box to continue.',
  add column if not exists error_summary text not null default 'Please fix the errors above.',
  add column if not exists error_generic text not null default 'Something went wrong. Please try again or reach out directly.';

-- Meta description trimmed to <= 160 characters.
update public.site_shell
set seo_description = 'I set up GoHighLevel and AI phone assistants so small businesses in the US, UK and Australia never miss a lead, a call or a booking. First 30-minute call free.'
where seo_description like 'I set up GoHighLevel and AI phone assistants%Your first 30-minute call is free.';

-- Public image bucket for admin uploads (case-study images, About portrait, hero poster/avatar, OG image).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif','image/gif'])
on conflict (id) do nothing;

do $$ begin
  create policy "Public read site-images" on storage.objects for select to anon, authenticated using (bucket_id = 'site-images');
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin upload site-images" on storage.objects for insert to authenticated with check (bucket_id = 'site-images');
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin update site-images" on storage.objects for update to authenticated using (bucket_id = 'site-images') with check (bucket_id = 'site-images');
exception when duplicate_object then null; end $$;
do $$ begin
  create policy "Admin delete site-images" on storage.objects for delete to authenticated using (bucket_id = 'site-images');
exception when duplicate_object then null; end $$;

-- Footer "Pages": keep the mockup's six links (FAQ stays in the header only; the footer was 44px taller than the mockup).
update public.nav_links set published = false where area = 'footer_pages' and label = 'FAQ' and href = '/#faq';
