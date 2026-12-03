-- 040: Analytics hardening after Sentinel's review of 036. Touches only objects created in 036.
--  * a real admin allowlist (admin_users + is_admin()) instead of "any signed-in user";
--  * a salt that is generated per day and deleted after a day, so old visitor hashes can no longer be recomputed;
--  * days are Asia/Dhaka days (hash reset, chart buckets and "today" all agree);
--  * the Do-Not-Track flag is enforced inside the database function;
--  * over-long input is rejected (not clamped), paths are stripped of query/hash, per-visitor rate limit;
--  * deterministic 14-month retention, run once per day on the first insert of the day (indexed on `day`);
--  * hygiene: revoke TRUNCATE etc.

-- 1. Admin allowlist ---------------------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;
insert into public.admin_users (user_id, email)
select id, email from auth.users where lower(email) = 'abdullah.dev.it@gmail.com'
on conflict (user_id) do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "Admins read analytics_events" on public.analytics_events;
create policy "Admins read analytics_events" on public.analytics_events for select to authenticated using (public.is_admin());
drop policy if exists "Admin write analytics_settings" on public.analytics_settings;
create policy "Admin write analytics_settings" on public.analytics_settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 2. Hygiene on privileges ---------------------------------------------------------------------------------
revoke all on public.analytics_events from anon, authenticated;
grant select on public.analytics_events to authenticated;
revoke all on public.analytics_settings from anon, authenticated;
grant select on public.analytics_settings to anon, authenticated;
grant insert, update, delete on public.analytics_settings to authenticated;

-- 3. Daily salt + Dhaka days -------------------------------------------------------------------------------
create table if not exists public.analytics_salts (
  day date primary key,
  salt text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
alter table public.analytics_salts enable row level security;
revoke all on public.analytics_salts from anon, authenticated;
drop table if exists public.analytics_private;   -- the old static salt: gone

alter table public.analytics_events alter column day set default ((now() at time zone 'Asia/Dhaka')::date);
create index if not exists analytics_events_visitor_idx on public.analytics_events (visitor_hash, created_at);

-- 4. Recorder ----------------------------------------------------------------------------------------------
drop function if exists public.analytics_record(text,text,text,boolean,text,text,text,text,text,text,text,text,text,jsonb);
create or replace function public.analytics_record(
  p_kind text, p_name text, p_path text, p_is_entry boolean,
  p_referrer_host text, p_utm_source text, p_utm_medium text, p_utm_campaign text,
  p_country text, p_device text, p_browser text, p_ip text, p_ua text, p_meta jsonb,
  p_dnt boolean default false
) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_today date := (now() at time zone 'Asia/Dhaka')::date;
  v_salt text;
  v_hash text;
  v_path text;
  v_new int;
begin
  if coalesce(p_dnt, false) then return; end if;                       -- Do Not Track / GPC is always honoured
  if coalesce((select enabled from public.analytics_settings limit 1), true) = false then return; end if;
  if p_kind not in ('pageview', 'event') then return; end if;
  if p_path is null or left(p_path, 1) <> '/' or length(p_path) > 300 then return; end if;
  if p_path ~ '[[:cntrl:]]' then return; end if;
  v_path := split_part(split_part(p_path, '#', 1), '?', 1);
  if v_path = '' then return; end if;
  if p_kind = 'event' and (p_name is null or p_name !~ '^[a-z0-9_]{1,40}$') then return; end if;
  -- reject, do not clamp
  if length(coalesce(p_referrer_host, '')) > 120 or length(coalesce(p_utm_source, '')) > 80
     or length(coalesce(p_utm_medium, '')) > 80 or length(coalesce(p_utm_campaign, '')) > 120
     or length(coalesce(p_browser, '')) > 40 then return; end if;
  if p_meta is not null and length(p_meta::text) > 600 then return; end if;

  -- today's salt (created on first use); on the first insert of a day also drop old salts and expired rows
  insert into public.analytics_salts (day) values (v_today) on conflict (day) do nothing;
  get diagnostics v_new = row_count;
  if v_new > 0 then
    delete from public.analytics_salts where day < v_today;
    delete from public.analytics_events where day < (v_today - interval '14 months')::date;
  end if;
  select salt into v_salt from public.analytics_salts where day = v_today;
  v_hash := left(encode(digest(v_salt || coalesce(p_ip, '') || '|' || coalesce(p_ua, ''), 'sha256'), 'hex'), 32);

  -- per-visitor rate limit: at most 60 rows a minute
  if (select count(*) from public.analytics_events where visitor_hash = v_hash and created_at > now() - interval '1 minute') >= 60 then
    return;
  end if;

  insert into public.analytics_events
    (kind, name, path, is_entry, referrer_host, utm_source, utm_medium, utm_campaign, country, device, browser, visitor_hash, meta)
  values (
    p_kind, case when p_kind = 'event' then p_name end, v_path, coalesce(p_is_entry, false),
    nullif(p_referrer_host, ''), nullif(p_utm_source, ''), nullif(p_utm_medium, ''), nullif(p_utm_campaign, ''),
    case when p_country ~ '^[A-Za-z]{2}$' then upper(p_country) end,
    case when p_device in ('desktop', 'mobile', 'tablet') then p_device end,
    nullif(p_browser, ''), v_hash, p_meta
  );
end $$;
revoke all on function public.analytics_record(text,text,text,boolean,text,text,text,text,text,text,text,text,text,jsonb,boolean) from public;
grant execute on function public.analytics_record(text,text,text,boolean,text,text,text,text,text,text,text,text,text,jsonb,boolean) to anon, authenticated;

-- 5. Summary: admins only, Dhaka days -----------------------------------------------------------------------
do $$
declare v_src text;
begin
  select pg_get_functiondef('public.analytics_summary(integer)'::regprocedure) into v_src;
  v_src := replace(v_src, $a$if auth.uid() is null then$a$, $a$if not public.is_admin() then$a$);
  v_src := replace(v_src, $a$((now() at time zone 'utc')::date)$a$, $a$((now() at time zone 'Asia/Dhaka')::date)$a$);
  v_src := replace(v_src, $a$(now() at time zone 'utc')::date$a$, $a$(now() at time zone 'Asia/Dhaka')::date$a$);
  execute v_src;
end $$;
revoke all on function public.analytics_summary(integer) from public, anon;
grant execute on function public.analytics_summary(integer) to authenticated;
