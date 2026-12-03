-- 051: Sentinel QA follow-ups plus shared service FAQs.
-- Additive. All new copy is admin-editable. Does not touch analytics row 976.

-- Proof bar: hours (moved from the old trust strip) and editable labels
alter table public.proof_bar
  add column if not exists hours_worked text,
  add column if not exists hours_label text not null default 'hours worked on Upwork',
  add column if not exists job_success_label text not null default 'Job Success',
  add column if not exists reviews_label text not null default 'from {n} reviews',
  add column if not exists reviews_heading text not null default 'Client reviews';

update public.proof_bar set
  hours_worked = coalesce(hours_worked, '603'),
  hours_label = coalesce(nullif(hours_label, ''), 'hours worked on Upwork'),
  job_success_label = coalesce(nullif(job_success_label, ''), 'Job Success'),
  reviews_label = coalesce(nullif(reviews_label, ''), 'from {n} reviews'),
  reviews_heading = coalesce(nullif(reviews_heading, ''), 'Client reviews'),
  updated_at = now()
where id = 1 and hours_worked is null;

-- Shared FAQs on the services index
alter table public.services_index
  add column if not exists shared_faqs jsonb not null default '[]'::jsonb;

update public.services_index set
  shared_faqs = '[
    {"q":"How much does it cost?","a":"My rate is **$15/hr** for direct work and **$17.25/hr** through Upwork. Project pricing depends on scope."},
    {"q":"Will I own everything you build?","a":"The system is built inside your own accounts."},
    {"q":"Do I need to be technical?","a":"No. I handle the set-up and walk you through it in plain English."}
  ]'::jsonb,
  updated_at = now()
where id = 1
  and (shared_faqs = '[]'::jsonb or shared_faqs is null);

-- Remove those shared questions from each service page (keep unique ones
-- and the empty "How long does a project take?" row).
update public.service_pages set
  faqs = coalesce((
    select jsonb_agg(elem)
    from jsonb_array_elements(faqs) as elem
    where elem->>'q' not in (
      'How much does it cost?',
      'Will I own everything you build?',
      'Do I need to be technical?'
    )
  ), '[]'::jsonb),
  updated_at = now()
where faqs is not null;

-- Footer "Services" should match the header and open /services
update public.nav_links
set href = '/services', updated_at = now()
where area = 'footer_pages' and label = 'Services' and href = '/#services';

-- Results strip: drop internal wording from the visible label only
update public.case_studies
set results = (
  select coalesce(jsonb_agg(
    case
      when elem->>'label' like '%(from the live workflow data)%'
        then jsonb_set(elem, '{label}', to_jsonb(trim(both from replace(elem->>'label', '(from the live workflow data)', ''))))
      else elem
    end
  ), results)
  from jsonb_array_elements(results) as elem
)
where results is not null
  and results::text like '%from the live workflow data%';

-- Privacy: booking under "What I collect", and voice_demo_start in tracked actions
update public.legal_pages set
  body = replace(
    body,
    E'**The contact form.** If you send the contact form, I collect your name, email address, the message you write and your confirmation that I may contact you.\n\n',
    E'**The contact form.** If you send the contact form, I collect your name, email address, the message you write and your confirmation that I may contact you.\n\n**Booking a call.** If you book a call through the Google Calendar link, Google collects what you type on the booking page (such as your name and email). I also receive those details so I can run the meeting.\n\n'
  ),
  last_updated = (now() at time zone 'Asia/Dhaka')::date
where slug = 'privacy'
  and body like '%**The contact form.** If you send the contact form%'
  and body not like '%**Booking a call.**%';

update public.legal_pages set
  body = replace(
    body,
    E'pressing "Book a free call" or any other link to the contact section, playing a video,',
    E'pressing "Book a free call" or any other link to the contact section or booking calendar, playing a recorded voice demo or a video,'
  ),
  last_updated = (now() at time zone 'Asia/Dhaka')::date
where slug = 'privacy'
  and body like '%pressing "Book a free call" or any other link to the contact section, playing a video,%';
