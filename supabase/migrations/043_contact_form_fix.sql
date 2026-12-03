-- 043: Contact form fix + /thank-you page. Additive (one deliberate hardening, see 2).
--
-- Root cause: the form did `insert(...).select("id")` as the anon role. A PostgREST insert with RETURNING also
-- needs a SELECT policy, and contact_submissions is readable by admins only (it never had an anon SELECT policy),
-- so every submission failed with 42501 "new row violates row-level security policy". 0 leads have ever been stored.
--
-- 1. submit_contact(): SECURITY DEFINER insert with a per-visitor hourly rate limit (hashed key, auto-purged).
-- 2. Direct anon INSERT on the table is closed (the RPC is the only public write path) so the anon key cannot spam it.
-- 3. mark_contact_emails(): lets the server record whether the Resend notification / confirmation went out.
-- 4. thank_you_page: editable /thank-you copy + notification/confirmation email copy.
-- 5. home_contact.error_rate_limited: editable message for the rate-limit case.
--
-- Rollback:
--   create policy "Allow anonymous insert" on public.contact_submissions for insert to anon with check (true);
--   grant insert on public.contact_submissions to anon;
--   drop function public.submit_contact(uuid,text,text,text,text,text,boolean,text);
--   drop function public.mark_contact_emails(uuid,text,text,text);

alter table public.contact_submissions
  add column if not exists consent boolean,
  add column if not exists notify_status text,
  add column if not exists notify_error text,
  add column if not exists confirm_status text;

create table if not exists public.contact_rate_limits (
  key text not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_contact_rate_limits_key_created
  on public.contact_rate_limits (key, created_at);
alter table public.contact_rate_limits enable row level security;
revoke all on table public.contact_rate_limits from anon, authenticated;

create or replace function public.submit_contact(
  p_id uuid,
  p_name text,
  p_email text,
  p_company text,
  p_message text,
  p_systems text,
  p_consent boolean,
  p_rate_key text
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_recent integer;
  v_total integer;
begin
  if coalesce(btrim(p_name), '') = '' or length(p_name) > 100
     or coalesce(btrim(p_email), '') = '' or length(p_email) > 254 or p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'
     or coalesce(btrim(p_message), '') = '' or length(p_message) > 5000
     or length(coalesce(p_company, '')) > 200 or length(coalesce(p_systems, '')) > 1000 then
    return 'invalid';
  end if;

  delete from public.contact_rate_limits where created_at < now() - interval '2 hours';

  select count(*) into v_recent from public.contact_rate_limits
    where key = coalesce(p_rate_key, '') and created_at > now() - interval '1 hour';
  if v_recent >= 5 then
    return 'rate_limited';
  end if;

  select count(*) into v_total from public.contact_rate_limits
    where created_at > now() - interval '1 hour';
  if v_total >= 60 then
    return 'rate_limited';
  end if;

  insert into public.contact_rate_limits (key) values (coalesce(p_rate_key, ''));

  insert into public.contact_submissions (id, name, email, company, message, systems, status, consent)
  values (p_id, btrim(p_name), lower(btrim(p_email)), nullif(btrim(coalesce(p_company, '')), ''),
          btrim(p_message), nullif(btrim(coalesce(p_systems, '')), ''), 'new', p_consent);

  return 'ok';
end;
$$;

revoke all on function public.submit_contact(uuid,text,text,text,text,text,boolean,text) from public;
grant execute on function public.submit_contact(uuid,text,text,text,text,text,boolean,text) to anon, authenticated;

-- Records the email outcome once, right after the lead is created (5 minute window, status still unset).
create or replace function public.mark_contact_emails(
  p_id uuid,
  p_notify text,
  p_confirm text,
  p_error text
) returns void
language sql
security definer
set search_path = public
as $$
  update public.contact_submissions
     set notify_status = left(p_notify, 40),
         confirm_status = left(p_confirm, 40),
         notify_error = left(p_error, 500)
   where id = p_id
     and notify_status is null
     and created_at > now() - interval '5 minutes';
$$;

revoke all on function public.mark_contact_emails(uuid,text,text,text) from public;
grant execute on function public.mark_contact_emails(uuid,text,text,text) to anon, authenticated;

-- The RPC is now the only public write path.
drop policy if exists "Allow anonymous insert" on public.contact_submissions;
revoke insert on table public.contact_submissions from anon;

alter table public.home_contact
  add column if not exists error_rate_limited text not null
  default 'You have sent a few messages in a short time. Please wait a little and try again, or email me directly.';

create table if not exists public.thank_you_page (
  id uuid primary key default gen_random_uuid(),
  seo_title text,
  eyebrow text,
  heading text,
  body text,
  confirmation_note text,
  steps_heading text,
  steps jsonb not null default '[]'::jsonb,
  work_heading text,
  work_all_label text,
  work_all_href text,
  primary_label text,
  primary_href text,
  notify_email text,
  confirm_enabled boolean not null default true,
  confirm_subject text,
  confirm_body text,
  updated_at timestamptz not null default now()
);

alter table public.thank_you_page enable row level security;
do $$
begin
  begin create policy "Public read thank_you_page" on public.thank_you_page for select to anon, authenticated using (true);
  exception when duplicate_object then null; end;
  begin create policy "Admin full access to thank_you_page" on public.thank_you_page for all to authenticated
    using (public.is_admin()) with check (public.is_admin());
  exception when duplicate_object then null; end;
end $$;

insert into public.thank_you_page
  (seo_title, eyebrow, heading, body, confirmation_note, steps_heading, steps,
   work_heading, work_all_label, work_all_href, primary_label, primary_href,
   notify_email, confirm_enabled, confirm_subject, confirm_body)
select
  'Thank you | Md Abdullah',
  'Message sent',
  'Thank you. *I''ve got your message.*',
  'It''s in my inbox now. I read every message myself, so you''ll hear back from me, not a bot.',
  'A confirmation is also on its way to your email.',
  'What happens next',
  '[{"value":"I read it","label":"I go through what you wrote and look at your setup before I reply."},
    {"value":"I reply within one working day","label":"I''m based in Dhaka (UTC+6) and answer Monday to Friday. Messages sent over a weekend get a reply on Monday."},
    {"value":"We talk it through","label":"If it''s a fit, we book a free 30-minute call. No pitch, just a clear plan."}]'::jsonb,
  'While you wait, see how I''ve helped others',
  'See all my work',
  '/work',
  'Back home',
  '/',
  null,
  true,
  'Thanks {name}, I got your message',
  E'Hi {name},\n\nThanks for getting in touch. Your message reached me and I''ll reply personally within one working day. I''m based in Dhaka (UTC+6) and reply Monday to Friday.\n\nIf it''s urgent, just reply to this email.\n\nMd Abdullah'
where not exists (select 1 from public.thank_you_page);
