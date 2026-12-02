-- Seed for 019 (mockup content). Inserts only when the tables are empty.
insert into public.site_shell (brand_mark, brand_name, skip_link_label, header_cta_label, header_cta_href, menu_button_label,
  footer_tagline, footer_pages_heading, footer_elsewhere_heading, footer_contact_heading, footer_location, footer_copyright,
  sticky_primary_label, sticky_primary_href, sticky_secondary_label, sticky_secondary_href)
select 'MA', 'Md Abdullah', 'Skip to content', 'Book a free call', '/#contact', 'Menu',
  'GoHighLevel and AI automation for businesses that don''t want to miss another lead.',
  'Pages', 'Elsewhere', 'Contact', 'Dhaka, Bangladesh · UTC+6', '© 2026 Md Abdullah',
  'Book a free call', '/#contact', 'WhatsApp', 'https://wa.me/8801645739121?text=Hi%20Md%2C%20I%27d%20like%20to%20talk%20about%20my%20leads'
where not exists (select 1 from public.site_shell);

insert into public.nav_links (area, label, href, open_in_new_tab, sort_order)
select * from (values
  ('header','Demos','/#demos',false,1),
  ('header','Services','/#services',false,2),
  ('header','Work','/#work',false,3),
  ('header','Reviews','/#reviews',false,4),
  ('header','FAQ','/#faq',false,5),
  ('header','About','/#about',false,6),
  ('footer_pages','Demos','/#demos',false,1),
  ('footer_pages','Services','/#services',false,2),
  ('footer_pages','Work','/work',false,3),
  ('footer_pages','Reviews','/#reviews',false,4),
  ('footer_pages','About','/about',false,5),
  ('footer_pages','Contact','/contact',false,6),
  ('footer_elsewhere','Upwork','https://www.upwork.com/freelancers/~01af865d8b1f985f2a',true,1),
  ('footer_elsewhere','Fiverr','https://www.fiverr.com/s/d0De5Nz',true,2),
  ('footer_elsewhere','LinkedIn','https://www.linkedin.com/in/dev-md-abdullah/',true,3),
  ('footer_elsewhere','GitHub','https://github.com/Md-Abdullah-321',true,4),
  ('footer_elsewhere','YouTube','https://www.youtube.com/@automationwithabdullah',true,5),
  ('footer_contact','abdullah.dev.it@gmail.com','mailto:abdullah.dev.it@gmail.com',false,1),
  ('footer_contact','WhatsApp','https://wa.me/8801645739121?text=Hi%20Md%2C%20I%27d%20like%20to%20talk%20about%20my%20leads',true,2),
  ('footer_contact','LinkedIn','https://www.linkedin.com/in/dev-md-abdullah/',true,3),
  ('footer_legal','Privacy Policy','/privacy',false,1),
  ('footer_legal','Terms of Service','/terms',false,2)
) as v(area,label,href,open_in_new_tab,sort_order)
where not exists (select 1 from public.nav_links);

insert into public.home_hero (pill_text, headline, subheading, primary_cta_label, primary_cta_href, secondary_cta_label, secondary_cta_href, secondary_cta_new_tab,
  avatar_url, avatar_alt, proof_line_1, proof_line_2, audience_note,
  video_eyebrow, video_title, video_caption, video_poster_url, video_embed_url, video_iframe_title, video_play_label,
  video_note_text, video_note_link_label, video_note_link_href, stats_aria_label, trust_testimonial_id, trust_quote, trust_attribution)
select 'For US, UK & Australian businesses and agencies',
  'Never miss a lead, a call or a *booking.*',
  'I set up GoHighLevel and AI phone assistants so every inquiry gets answered, booked and followed up automatically, even when your team is busy or asleep.',
  'Book a free call', '/#contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a', true,
  '/images/redesign/avatar.jpg', 'Md Abdullah',
  '**Top Rated** on Upwork · ★★★★★ **4.9** from 20 reviews',
  '**54 projects** completed, on and off Upwork',
  '**Your first 30-minute call is free.** Built for small-business owners, agencies and marketers. No tech knowledge needed: I handle the setup and explain it in plain English.',
  'Start here', 'Meet Md: *what I build* and how it helps', 'A short introduction to who I am and how I work.',
  '/images/redesign/hero-poster.jpg', 'https://cap.so/embed/mqtf291b8cnr3ma?autoplay=1',
  'Introduction video: who Md is and what he builds', 'Play the introduction video',
  'Prefer to read?', 'See what I can do for you', '/#services', 'Track record',
  (select id from public.testimonials where client_name = 'Samantha Venegas' limit 1),
  'I can''t recommend this developer highly enough! From start to finish, he went far beyond what was originally outlined in the project.',
  'American Life Insurance · Upwork review'
where not exists (select 1 from public.home_hero);

insert into public.home_stats (value, label, sort_order)
select * from (values
  ('*Top* Rated','Upwork badge',1),
  ('100%','Job Success score',2),
  ('4.9*★*','from 20 client reviews',3),
  ('603','hours worked on Upwork',4),
  ('54','projects completed, on and off Upwork',5)
) as v(value,label,sort_order)
where not exists (select 1 from public.home_stats);
