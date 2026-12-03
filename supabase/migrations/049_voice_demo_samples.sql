-- 049: recorded voice-demo samples (DAS demo calls) plus a public audio bucket.
-- Live ElevenLabs agent stays off. Copy and samples are editable from /admin/voice-demo.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-audio',
  'site-audio',
  true,
  2097152,
  array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/x-m4a']::text[]
)
on conflict (id) do nothing;

drop policy if exists "Public read site-audio" on storage.objects;
create policy "Public read site-audio"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-audio');

drop policy if exists "Admin upload site-audio" on storage.objects;
create policy "Admin upload site-audio"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'site-audio' and public.is_admin());

drop policy if exists "Admin update site-audio" on storage.objects;
create policy "Admin update site-audio"
  on storage.objects for update to authenticated
  using (bucket_id = 'site-audio' and public.is_admin())
  with check (bucket_id = 'site-audio' and public.is_admin());

drop policy if exists "Admin delete site-audio" on storage.objects;
create policy "Admin delete site-audio"
  on storage.objects for delete to authenticated
  using (bucket_id = 'site-audio' and public.is_admin());

create table if not exists public.voice_demo_samples (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  published boolean not null default true,
  sort_order integer not null default 0,
  title text not null,
  description text,
  transcript text,
  audio_url text not null,
  duration_secs numeric(6,1) not null default 0,
  waveform integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.voice_demo_samples enable row level security;

drop policy if exists "Public read voice_demo_samples" on public.voice_demo_samples;
create policy "Public read voice_demo_samples"
  on public.voice_demo_samples for select to anon, authenticated
  using (true);

drop policy if exists "Admin full access to voice_demo_samples" on public.voice_demo_samples;
create policy "Admin full access to voice_demo_samples"
  on public.voice_demo_samples for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into public.voice_demo_samples
  (slug, published, sort_order, title, description, transcript, audio_url, duration_secs, waveform)
values
(
  'dental-treatment-enquiry',
  true,
  10,
  'AI receptionist – dental clinic',
  'A caller asks about clear aligners. The receptionist explains how treatment works, who it can help, and where the clinic is — without rushing them to book.',
  'Agent: Hello, you''ve reached Downtown Houston Dental. How can I help you?
Caller: Yes, hello there. I''m just phoning because I saw on your website that you''re offering Invisalign. I''ve been wanting to straighten my teeth without metal braces. Could you tell me a bit about how it works?
Agent: Great question. Invisalign uses a series of clear, custom-made trays that gently shift your teeth into place, and you swap to a new set every couple of weeks with check-ins along the way. Most treatment takes around twelve months, and the aligners are removable so there are no food restrictions. Would you like to know whether you might be a good candidate?
Caller: Yeah, that would be good to know. Thank you.
Agent: Invisalign can help with mild to moderate issues like crooked or crowded teeth, gaps, and bite problems such as overbite or underbite. The best way to confirm is a consultation with Dr. Johnson, who would examine your teeth and create a custom plan. Would you like me to tell you more about what happens at that consultation?
Caller: Possibly. I''ve just moved into the area, so I''m just getting basic information at the moment.
Agent: No problem at all, take your time. We''re right at 910 Louisiana Street, Suite 190, easy to reach through the downtown tunnel system. Is there anything else you''d like to know while you''re getting settled in?
Caller: No, that''s all for now. Thank you.
Agent: You''re very welcome. Feel free to reach out anytime, and we''d be glad to help whenever you''re ready. Have a great day!',
  '/audio/voice-demo/dental-treatment-enquiry.mp3',
  85.2,
  array[78,54,72,26,100,98,35,37,52,41,50,35,43,57,52,28,41,24,65,57,46,48,50,48,59,41,30,46,57,26,52,30,30,61,30,65,46,50,52,52,52,39,48,28,50,46,39,33,46,39,20,78,11,65,54,39,41,57,22,9,89,43,70,30,43,37,43,61,57,46,85,37,9,74,46,30,50,74,48,9]
),
(
  'dental-hours-and-booking',
  true,
  20,
  'Checking hours – dental practice',
  'An after-hours-style call: the receptionist confirms someone is there, gives opening hours including the weekend, and explains how to book.',
  'Caller: Hello? Is anyone there?
Agent: Hello there, and welcome to Louth Dental Care! I''m here and happy to help. What can I do for you today?
Caller: I was just checking to see what your opening hours were.
Agent: Of course! We''re open Monday to Friday from eight in the morning until eight in the evening. On Saturdays we''re open from nine until half past four, and on Sundays from nine until half past twelve. Is there anything else you''d like to know?
Caller: Are you able to book appointments?
Agent: I''m not able to book appointments myself, but our team can help you with that. You can give us a call and they''ll get you sorted. Would you like the phone number, or is there anything else I can help with?
Caller: Yes, write it down, please.
Agent: Sure thing. The number is 01507 601 367. You can also email us at info@louthdentalcare.co.uk if that''s easier. Is there anything else I can help you with today?
Caller: Do you do hygienist?
Agent: Yes, we do offer hygiene services here at Louth Dental Care. Our hygienists help keep your teeth and gums healthy with professional cleaning and advice.',
  '/audio/voice-demo/dental-hours-and-booking.mp3',
  82.2,
  array[79,41,86,69,76,93,100,45,28,55,76,59,69,31,52,76,83,48,52,69,69,79,66,59,59,52,34,69,55,45,69,93,45,76,86,55,48,59,45,45,69,72,31,66,45,48,24,59,62,28,72,97,76,45,45,59,66,59,62,52,69,52,59,48,72,55,34,62,97,72,55,100,59,14,14,14,14,14,14,14]
),
(
  'emergency-roof-repair',
  true,
  30,
  'Emergency enquiry – roofing company',
  'A trades receptionist takes an urgent repair call, checks the service area and the damage, and offers to set up an inspection.',
  'Agent: Hello, you''ve reached James Neill Roofing Repair. How can I help you?
Caller: We need to have a roof fixed. Got some broken tiles. Is that something you can help with?
Agent: Yes, we can help with that. We handle roof repairs and shingle replacement, so broken tiles are right in our wheelhouse. Could you tell me where the property is located?
Caller: Yeah, it''s in Jacksonville.
Agent: Great, Jacksonville is right in our service area. Can you tell me a bit more about the damage, like where on the roof you''re seeing the broken tiles?
Caller: Right in the middle. An eagle was flying over and dropped a rock, and it went right through the roof.
Agent: Oh wow, that''s a first. We can definitely take a look at that. Would you like to set up a roof inspection so we can assess the damage?',
  '/audio/voice-demo/emergency-roof-repair.mp3',
  43.4,
  array[100,38,58,38,62,54,15,15,46,73,92,58,65,73,62,42,58,62,46,42,73,96,58,58,50,46,38,42,46,69,31,15,54,62,42,15,15,73,69,19,85,85,81,50,46,42,58,42,77,42,54,54,15,62,92,65,38,15,50,69,69,38,42,65,38,54,23,15,85,58,15,81,54,46,77,58,65,35,35,15]
)
on conflict (slug) do nothing;

update public.voice_demo set
  enabled = true,
  show_on_home = true,
  show_on_services = true,
  agent_id = null,
  audio_url = null,
  audio_caption = null,
  eyebrow = 'Voice AI demo',
  heading = 'Hear a *voice agent* I built',
  intro = 'Short recorded calls with receptionists I set up for businesses. Press play — the audio loads only when you do.',
  note = 'These are recordings of demo calls, not live conversations with a real patient or customer.',
  start_label = 'Start the demo call',
  updated_at = now()
where id = 1;
