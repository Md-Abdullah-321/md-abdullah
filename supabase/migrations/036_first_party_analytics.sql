-- 036: First-party, cookieless analytics. Additive only.
--
-- analytics_events    one row per pageview or custom event. No IP address, no cookie id: `visitor_hash` is a
--                     one-way hash of (secret salt + UTC day + IP + user agent) made inside the database, so it
--                     cannot be linked across days and the IP itself is never stored.
-- analytics_private   holds the secret salt (no policies: not readable through the API).
-- analytics_settings  singleton switches editable in /admin (enabled, honour Do-Not-Track / GPC).
-- analytics_record()  the ONLY way to insert (SECURITY DEFINER, validated, length-limited). Callable by anon.
-- analytics_summary() aggregated numbers for the admin dashboard (authenticated users only).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  day date not null default ((now() at time zone 'utc')::date),
  kind text not null check (kind in ('pageview', 'event')),
  name text,
  path text not null,
  is_entry boolean not null default false,
  referrer_host text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  country text,
  device text check (device in ('desktop', 'mobile', 'tablet')),
  browser text,
  visitor_hash text not null,
  meta jsonb
);
create index if not exists analytics_events_day_idx on public.analytics_events (day);
create index if not exists analytics_events_kind_day_idx on public.analytics_events (kind, day);
create index if not exists analytics_events_name_day_idx on public.analytics_events (name, day) where name is not null;
create index if not exists analytics_events_path_idx on public.analytics_events (path);

create table if not exists public.analytics_private (
  id integer primary key default 1 check (id = 1),
  salt text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
insert into public.analytics_private (id) values (1) on conflict (id) do nothing;

create table if not exists public.analytics_settings (
  id uuid primary key default gen_random_uuid(),
  enabled boolean not null default true,
  honor_dnt boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.analytics_settings (enabled, honor_dnt)
select true, true where not exists (select 1 from public.analytics_settings);

alter table public.analytics_events enable row level security;
alter table public.analytics_private enable row level security;
alter table public.analytics_settings enable row level security;
revoke all on public.analytics_private from anon, authenticated;
revoke insert, update, delete on public.analytics_events from anon, authenticated;
do $$
begin
  begin create policy "Admins read analytics_events" on public.analytics_events for select to authenticated using (true); exception when duplicate_object then null; end;
  begin create policy "Public read analytics_settings" on public.analytics_settings for select to anon, authenticated using (true); exception when duplicate_object then null; end;
  begin create policy "Admin write analytics_settings" on public.analytics_settings for all to authenticated using (true) with check (true); exception when duplicate_object then null; end;
end $$;
grant select on public.analytics_events to authenticated;

create or replace function public.analytics_record(
  p_kind text, p_name text, p_path text, p_is_entry boolean,
  p_referrer_host text, p_utm_source text, p_utm_medium text, p_utm_campaign text,
  p_country text, p_device text, p_browser text, p_ip text, p_ua text, p_meta jsonb
) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare
  v_salt text;
  v_hash text;
  v_enabled boolean;
begin
  select enabled into v_enabled from public.analytics_settings limit 1;
  if coalesce(v_enabled, true) = false then return; end if;
  if p_kind not in ('pageview', 'event') then return; end if;
  if p_path is null or left(p_path, 1) <> '/' or length(p_path) > 300 then return; end if;
  if p_kind = 'event' and (p_name is null or p_name !~ '^[a-z0-9_]{1,40}$') then return; end if;
  select salt into v_salt from public.analytics_private where id = 1;
  v_hash := left(encode(digest(v_salt || ((now() at time zone 'utc')::date)::text || coalesce(p_ip, '') || '|' || coalesce(p_ua, ''), 'sha256'), 'hex'), 32);
  insert into public.analytics_events
    (kind, name, path, is_entry, referrer_host, utm_source, utm_medium, utm_campaign, country, device, browser, visitor_hash, meta)
  values (
    p_kind, case when p_kind = 'event' then p_name end, left(p_path, 300), coalesce(p_is_entry, false),
    left(nullif(p_referrer_host, ''), 120), left(nullif(p_utm_source, ''), 80), left(nullif(p_utm_medium, ''), 80), left(nullif(p_utm_campaign, ''), 120),
    case when p_country ~ '^[A-Za-z]{2}$' then upper(p_country) end,
    case when p_device in ('desktop', 'mobile', 'tablet') then p_device end,
    left(nullif(p_browser, ''), 40), v_hash,
    case when p_meta is not null and length(p_meta::text) <= 600 then p_meta end
  );
  -- Retention: opportunistically drop raw rows older than 14 months.
  if random() < 0.01 then
    delete from public.analytics_events where created_at < now() - interval '14 months';
  end if;
end $$;
revoke all on function public.analytics_record(text,text,text,boolean,text,text,text,text,text,text,text,text,text,jsonb) from public;
grant execute on function public.analytics_record(text,text,text,boolean,text,text,text,text,text,text,text,text,text,jsonb) to anon, authenticated;

-- Aggregates for the admin dashboard. "Visitors" are daily-unique (the hash changes every day).
create or replace function public.analytics_summary(p_days integer default 30)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_days integer := greatest(1, least(coalesce(p_days, 30), 400));
  v_from date := ((now() at time zone 'utc')::date) - (greatest(1, least(coalesce(p_days, 30), 400)) - 1);
  v_result jsonb;
begin
  if auth.uid() is null then
    raise exception 'not authorised';
  end if;
  with ev as (select * from public.analytics_events where day >= v_from),
  days as (select generate_series(v_from, (now() at time zone 'utc')::date, interval '1 day')::date as day),
  series as (
    select d.day,
      count(*) filter (where e.kind = 'pageview') as pageviews,
      count(distinct e.visitor_hash) filter (where e.kind = 'pageview') as visitors,
      count(*) filter (where e.name = 'cta_click') as cta_clicks,
      count(*) filter (where e.name = 'form_submit') as form_submits
    from days d left join ev e on e.day = d.day group by d.day order by d.day
  )
  select jsonb_build_object(
    'days', v_days,
    'from', v_from,
    'totals', jsonb_build_object(
      'pageviews', (select count(*) from ev where kind = 'pageview'),
      'visitors', (select count(*) from (select distinct day, visitor_hash from ev where kind = 'pageview') x),
      'cta_clicks', (select count(*) from ev where name = 'cta_click'),
      'form_submits', (select count(*) from ev where name = 'form_submit'),
      'video_plays', (select count(*) from ev where name = 'video_play'),
      'outbound_clicks', (select count(*) from ev where name = 'outbound_click')
    ),
    'series', (select coalesce(jsonb_agg(jsonb_build_object('day', day, 'pageviews', pageviews, 'visitors', visitors, 'cta_clicks', cta_clicks, 'form_submits', form_submits) order by day), '[]'::jsonb) from series),
    'top_pages', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select path, count(*) as views, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' group by path order by views desc limit 10) t),
    'referrers', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(referrer_host, 'Direct / none') as source, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' and is_entry group by 1 order by visitors desc limit 10) t),
    'utm_sources', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select utm_source as source, coalesce(utm_medium, '') as medium, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' and is_entry and utm_source is not null group by 1, 2 order by visitors desc limit 10) t),
    'countries', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(country, '??') as country, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' group by 1 order by visitors desc limit 10) t),
    'devices', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(device, 'unknown') as device, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' group by 1 order by visitors desc) t),
    'browsers', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(browser, 'unknown') as browser, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'pageview' group by 1 order by visitors desc limit 6) t),
    'events', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select name, count(*) as total, count(distinct (day, visitor_hash)) as visitors from ev where kind = 'event' group by name order by total desc) t),
    'outbound', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(meta->>'platform', 'other') as platform, count(*) as clicks from ev where name = 'outbound_click' group by 1 order by clicks desc) t),
    'cta_locations', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (select coalesce(meta->>'location', 'unknown') as location, count(*) as clicks from ev where name = 'cta_click' group by 1 order by clicks desc limit 8) t),
    'funnel', jsonb_build_object(
      'visitors', (select count(*) from (select distinct day, visitor_hash from ev where kind = 'pageview') x),
      'cta', (select count(*) from (select distinct day, visitor_hash from ev where name = 'cta_click') x),
      'form', (select count(*) from (select distinct day, visitor_hash from ev where name = 'form_submit') x)
    )
  ) into v_result;
  return v_result;
end $$;
revoke all on function public.analytics_summary(integer) from public, anon;
grant execute on function public.analytics_summary(integer) to authenticated;
