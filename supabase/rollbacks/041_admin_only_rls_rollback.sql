-- NOT a migration (lives outside supabase/migrations on purpose). Run manually only if 041 must be undone:
-- it puts every admin-only policy back to "any signed-in user". Re-opens leads and content to any signed-in account.
-- Rolls 041 back: every public policy that uses public.is_admin() on an "authenticated"-only role (except analytics) goes back to using (true).
do $$
declare p record;
begin
  for p in select schemaname, tablename, policyname, cmd from pg_policies
    where schemaname='public' and roles::text='{authenticated}' and (qual='is_admin()' or with_check='is_admin()')
      and tablename not like 'analytics_%'
  loop
    execute format('drop policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    execute format('create policy %I on %I.%I for %s to authenticated %s %s', p.policyname, p.schemaname, p.tablename, p.cmd,
      case when p.cmd in ('INSERT') then '' else 'using (true)' end,
      case when p.cmd in ('ALL','INSERT','UPDATE') then 'with check (true)' else '' end);
  end loop;
end $$;
drop policy if exists "Admin upload site-images" on storage.objects;
create policy "Admin upload site-images" on storage.objects for insert to authenticated with check (bucket_id = 'site-images');
drop policy if exists "Admin update site-images" on storage.objects;
create policy "Admin update site-images" on storage.objects for update to authenticated using (bucket_id = 'site-images') with check (bucket_id = 'site-images');
drop policy if exists "Admin delete site-images" on storage.objects;
create policy "Admin delete site-images" on storage.objects for delete to authenticated using (bucket_id = 'site-images');
