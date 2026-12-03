-- 041: Replaces every "any signed-in user" policy with an admin-allowlist check (public.is_admin()). APPLIED.
-- Why: Supabase Auth public signups are ON (disable_signup=false, email provider on), so anyone with a confirmed
-- email can become `authenticated` and today could read contact_submissions (lead PII) and edit all site content.
-- Needs migration 040 (public.is_admin(), public.admin_users). Run only once admin_users contains the real admin(s).
-- Cheapest alternative: turn off "Allow new users to sign up" in Supabase Dashboard > Authentication > Sign In / Providers.
do $$
declare p record; q text; c text;
begin
  for p in
    select schemaname, tablename, policyname, cmd, qual, with_check
    from pg_policies
    where schemaname = 'public' and roles::text = '{authenticated}' and (qual = 'true' or with_check = 'true')
  loop
    q := case when p.qual = 'true' then 'public.is_admin()' else p.qual end;
    c := case when p.with_check = 'true' then 'public.is_admin()' else p.with_check end;
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    execute format('create policy %I on %I.%I for %s to authenticated %s %s',
      p.policyname, p.schemaname, p.tablename, p.cmd,
      case when q is not null then 'using (' || q || ')' else '' end,
      case when c is not null then 'with check (' || c || ')' else '' end);
  end loop;
end $$;

-- storage: only admins may write site images (public read stays)
drop policy if exists "Admin upload site-images" on storage.objects;
create policy "Admin upload site-images" on storage.objects for insert to authenticated with check (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "Admin update site-images" on storage.objects;
create policy "Admin update site-images" on storage.objects for update to authenticated using (bucket_id = 'site-images' and public.is_admin()) with check (bucket_id = 'site-images' and public.is_admin());
drop policy if exists "Admin delete site-images" on storage.objects;
create policy "Admin delete site-images" on storage.objects for delete to authenticated using (bucket_id = 'site-images' and public.is_admin());
