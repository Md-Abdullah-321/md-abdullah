-- 025 seed: legal pages + work index, from mockup pages/privacy.html, terms.html, work.html
begin;
insert into public.legal_pages (slug, title, eyebrow, last_updated, body, seo_title, breadcrumb_home_label, cta_eyebrow, cta_heading, cta_lead, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, cta_secondary_new_tab, published) values ('privacy', 'Privacy Policy', 'Legal', '2026-12-02', 'I''m Md Abdullah, a freelance GoHighLevel, automation and voice-AI developer based in Dhaka, Bangladesh. This page explains what information I collect when you use this website, and how I use it.

## What I collect

If you send the contact form, I collect your name, email address and the message you write, along with your confirmation that I may contact you.

If you book a call, the booking calendar may also collect your name, email address, the time you choose and any note you add.

The site may also receive basic technical data that most websites collect automatically, such as your browser type or which pages were viewed, if analytics are switched on.

## How I use it

I use this information only to reply to you, to arrange a call, and to carry out project work if we work together. I do not sell your information, and I do not share it for advertising.

## Third-party tools

The site may use third-party tools to host the contact form, run the call-booking calendar, and measure how the site is used (analytics). Those tools process the details you give them, or basic usage data, under their own privacy policies. I only use them for the purposes above.

## Cookies

The site may use cookies or similar technology that the booking, form or analytics tools need in order to work, or to understand how the site is used. You can control cookies in your browser settings.

## How long I keep it

I keep inquiry and project-related messages for as long as I need them to reply, do the work, and keep a normal business record. I then delete or archive them when they are no longer needed.

## Your requests

You can ask me what I hold about you, or ask me to update or delete it. Email me at [abdullah.dev.it@gmail.com](mailto:abdullah.dev.it@gmail.com) and I will handle the request.

## How to contact me

Md Abdullah
Dhaka, Bangladesh
Email: [abdullah.dev.it@gmail.com](mailto:abdullah.dev.it@gmail.com)
WhatsApp: [message me](https://wa.me/8801645739121?text=Hi%20Md%2C%20I%27d%20like%20to%20talk%20about%20my%20leads)

If I update this policy, I will change the date at the top of this page.', 'Privacy Policy | Md Abdullah', 'Home', 'Get in touch', 'A question about this page?', 'Email me and I will be happy to help. The first 30-minute call is free if you would rather talk through a project.', 'Book a free call', '/#contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a', true, true);
insert into public.legal_pages (slug, title, eyebrow, last_updated, body, seo_title, breadcrumb_home_label, cta_eyebrow, cta_heading, cta_lead, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, cta_secondary_new_tab, published) values ('terms', 'Terms of Service', 'Legal', '2026-12-02', 'These terms apply when you use this website or hire me, Md Abdullah, for GoHighLevel, automation or voice-AI work. I am a freelance developer based in Dhaka, Bangladesh.

## The work

The work I do for you is set out in a written proposal or an Upwork (or similar) contract. That document is the agreement for the project: what I will build, the timeline and the fee. These terms add general conditions. If something in a signed proposal or contract conflicts with this page, the proposal or contract comes first.

## Quotes and payment

Quotes are based on the scope we agree in writing. If the scope changes, the fee or timeline may change too, and I will confirm that with you before doing the extra work.

Payment terms are those in the proposal or contract, including Upwork''s terms when you hire me there. Work may be paused if an agreed payment is late.

## Your responsibilities

You provide timely decisions, content, and access to the accounts and tools I need, such as GoHighLevel. I can only build and test the system if that access is in place.

## Ownership and handover

Work is handed over when agreed invoices are paid in full. Systems are typically built in your own accounts, and you keep access to those accounts. Until payment is complete, I may withhold a final handover.

## Third-party platforms

Work often uses third-party platforms such as GoHighLevel, Twilio and ElevenLabs. Those services have their own terms and pricing. I am not responsible for outages, policy changes or fees charged by those platforms.

## Results

I will do the work described in our agreement with care. I do not guarantee specific business results, such as a number of leads, bookings or sales, because those depend on many factors outside the build itself.

## Limitation of liability

To the extent allowed by law, I am not liable for indirect or consequential losses, or for loss of profit, data or business. My total liability for a project is limited to the fees you paid me for that project.

## Confidentiality

I will keep your business information confidential and use it only to do the work, unless you agree otherwise or the law requires disclosure.

## Changes

I may update these terms from time to time. The date at the top of this page will change when I do. For a project already under a signed proposal or contract, that agreement still applies.

## How to contact me

Questions about these terms: [abdullah.dev.it@gmail.com](mailto:abdullah.dev.it@gmail.com).', 'Terms of Service | Md Abdullah', 'Home', 'Get in touch', 'A question about this page?', 'Email me and I will be happy to help. The first 30-minute call is free if you would rather talk through a project.', 'Book a free call', '/#contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a', true, true);
update public.legal_pages set seo_description='How Md Abdullah collects, uses and protects the information you share on this website.' where slug='privacy';
update public.legal_pages set seo_description='The general terms that apply when you use this website or hire Md Abdullah for GoHighLevel, automation or voice-AI work.' where slug='terms';
insert into public.work_page (seo_title, seo_description, breadcrumb_home_label, breadcrumb_label, eyebrow, heading, sub, featured_badge_label, read_label, walkthrough_label, website_label, more_eyebrow, more_heading, more_lead, finder_eyebrow, finder_heading, finder_lead, demos_eyebrow, demos_heading, demos_lead, cta_eyebrow, cta_heading, cta_lead, cta_primary_label, cta_primary_href, cta_secondary_label, cta_secondary_href, cta_secondary_new_tab) values ('Work | Md Abdullah', 'Eight real GoHighLevel and AI automation builds for small businesses, agencies and marketers, each with the goal, what I built and the result.', 'Home', 'Work', 'Work', 'Real systems for *real businesses.*', 'Eight builds for small-business owners, agencies and marketers in the US, UK and Australia, out of 54 projects completed. Each one started with a problem: missed follow-up, forgotten appointments, or a process that lived in too many places.', 'Featured case study', 'Read the case study →', 'Watch walkthrough', 'Visit website', 'More projects', 'More from *the 54.*', 'A selection of project titles from my Upwork history, shown without client names. The 54 projects also include direct clients outside Upwork.', 'Find the closest match', 'Start from *your problem.*', 'You don''t need to know the technical solution. Pick the situation closest to what''s slowing your business down.', 'Prefer to watch?', 'See it working, *not just described.*', 'Short screen recordings of real builds. Each one opens in a new tab.', 'Let''s talk', 'Ready to stop *missing leads?*', 'Tell me what''s slipping through. The first 30-minute call is free, and I''ll tell you what I''d automate first.', 'Book a free call', '/#contact', 'Hire me on Upwork', 'https://www.upwork.com/freelancers/~01af865d8b1f985f2a', true);
insert into public.work_stats (value, label, sort_order) values ('*Top* Rated', 'Upwork badge', 0);
insert into public.work_stats (value, label, sort_order) values ('100%', 'Job Success score', 1);
insert into public.work_stats (value, label, sort_order) values ('4.9*★*', 'from 20 client reviews', 2);
insert into public.work_stats (value, label, sort_order) values ('603', 'hours worked on Upwork', 3);
insert into public.work_stats (value, label, sort_order) values ('54', 'projects completed, on and off Upwork', 4);
insert into public.work_more_items (tag, title, sort_order) values ('GoHighLevel', 'GoHighLevel website migration and creation', 0);
insert into public.work_more_items (tag, title, sort_order) values ('GoHighLevel', 'HubSpot to GoHighLevel migration', 1);
insert into public.work_more_items (tag, title, sort_order) values ('GoHighLevel', 'Custom training portal in GoHighLevel', 2);
insert into public.work_more_items (tag, title, sort_order) values ('Funnels', 'HTML landing page converted into an editable GoHighLevel funnel', 3);
insert into public.work_more_items (tag, title, sort_order) values ('Email', 'Mailgun set-up for GoHighLevel to fix email deliverability', 4);
insert into public.work_more_items (tag, title, sort_order) values ('n8n', 'Twilio call recording, transcription and AI summary with n8n', 5);
insert into public.work_more_items (tag, title, sort_order) values ('Automation', 'GoHighLevel automations for social media', 6);
insert into public.work_more_items (tag, title, sort_order) values ('Integrations', 'Connecting StealthSeminar and GoHighLevel', 7);
insert into public.work_more_items (tag, title, sort_order) values ('n8n', 'n8n automation program development', 8);
insert into public.work_more_items (tag, title, sort_order) values ('CRM', 'CRM form, task automation and sample-tracking dashboard', 9);
insert into public.work_more_items (tag, title, sort_order) values ('Zapier / Make', 'Connecting GoHighLevel forms, Google Sheets, Discord and Make or Zapier', 10);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('Appointments', 'Reminders and no-shows depend on someone remembering', 'Confirmations, reminders, cancellations, no-shows and sold or not-sold follow-up across more than one calendar.', 'Lead & appointment automation →', '/work/american-life-insurance-lead-appointment-automation', 0);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('Missed calls', 'You want every call answered, qualified and booked', 'An AI phone assistant that talks to the caller, plus a repeatable path from purchase to a ready-to-use client account.', 'Voice agent & onboarding →', '/work/ai-voice-agent-sales-client-onboarding', 1);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('Sales demos', 'A generic AI demo doesn''t convince prospects', 'A personalized assistant built from the prospect''s own website, ready to try during the sales conversation.', 'Demo Agent Suite →', '/work/demo-agent-suite-ai-sales-demos', 2);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('Service businesses', 'Request, quote, booking and invoice live in separate places', 'One record per job, with a clear status and automatic updates for the customer and the team.', 'Service management system →', '/work/arctic-dry-ice-service-management', 3);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('Multi-step journeys', 'Staff track forms and stages by hand', 'The right forms go out at the right stage, incomplete ones get a reminder, and everyone can see where each customer is.', 'Repair workflow automation →', '/work/executive-smash-repairs-workflow-automation', 4);
insert into public.work_finders (kicker, title, text, link_label, href, sort_order) values ('A messy CRM', 'Marketing, invoicing, pipeline and reviews are separate jobs', 'Appointments, newsletters, referrals, feedback, invoices and Google reviews inside one CRM.', 'Enterprise CRM system →', '/work/enterprise-gohighlevel-crm-and-ai-automation-system', 5);
update public.projects set work_slot='featured', work_sort=0, work_kicker='Featured walkthrough', work_visual_title='Appointments that run *themselves*', work_visual_text='Confirmations, reminders and follow-up across several calendars.', work_client=null, work_meta=null, work_title='Lead generation & appointment automation', work_goal='Keep appointments, reminders and follow-up running across several calendars without anyone chasing.', work_built='A production system in GoHighLevel covering confirmations, reminders, cancellations, no-shows, rescheduling and sold or not-sold follow-up.', work_result='2,000+ enrollments in several individual appointment workflows, from the live workflow data. Confirmations, reminders, no-show and sold or not-sold follow-up now run on their own. Samantha said I "went far beyond what was originally outlined".', work_metrics='[{"value": "2,000+", "label": "enrollments in appointment automations"}, {"value": "8 stages", "label": "of an appointment tracked automatically"}, {"value": "2 calendars", "label": "personal and office, side by side"}]'::jsonb, work_chips='{}'::text[], work_badges=array['Appointments', 'US · Insurance']::text[], work_walkthrough_url='https://www.youtube.com/watch?v=-P-XHQgCyu8', work_website_url=null, work_image_url='/images/redesign/work-featured-poster.jpg', work_image_alt='Appointment automation walkthrough poster' where slug='american-life-insurance-lead-appointment-automation';
update public.projects set work_slot='case', work_sort=1, work_kicker='AI sales demos', work_visual_title='A demo built from the prospect''s own website', work_visual_text=null, work_client='Demo Agent Suite', work_meta='· Sales demo platform', work_title='Demo Agent Suite: personalized AI sales demos', work_goal='Let a prospect talk to an AI assistant built from their own website before they buy.', work_built='The automation behind it: n8n, ElevenLabs voice AI and GoHighLevel connected so each step triggers the next automatically.', work_result='Each prospect can now get an assistant set up around their own business instead of a generic demo, and the set-up repeats from one prospect to the next.', work_metrics='[{"value": "1 assistant per prospect", "label": "built from their own website"}, {"value": "3 tools connected", "label": "n8n, ElevenLabs voice AI and GoHighLevel"}, {"value": "Talk, not read", "label": "prospects speak with the assistant before they buy"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url='https://www.youtube.com/watch?v=HvS0JVZy2is', work_website_url=null, work_image_url=null, work_image_alt=null where slug='demo-agent-suite-ai-sales-demos';
update public.projects set work_slot='case', work_sort=2, work_kicker='AI phone assistant', work_visual_title='From purchase to a ready-to-use account', work_visual_text=null, work_client='The Office Manager AI', work_meta='· US', work_title='AI voice agent sales & client onboarding', work_goal='Turn every purchased Voice AI service into a ready-to-use client account, without manual set-up.', work_built='A connected system in GoHighLevel and n8n: it spots the purchase, sets up the client account, configures the voice assistant and runs a quality check.', work_result='Each purchase now follows one automated path to a ready client account. A purchase can only be used once, and one customer can buy several Voice AI products. Chris called me "an exceptional worker".', work_metrics='[{"value": "9 steps", "label": "automated from purchase to a ready client"}, {"value": "1 purchase, 1 set-up", "label": "a purchase can only be used once"}, {"value": "Several products", "label": "one customer can buy more than one service"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url='https://www.youtube.com/watch?v=ciuybsI1mFI', work_website_url=null, work_image_url=null, work_image_alt=null where slug='ai-voice-agent-sales-client-onboarding';
update public.projects set work_slot='case', work_sort=3, work_kicker='Service businesses', work_visual_title='Request, quote, book and invoice in one place', work_visual_text=null, work_client='Arctic Dry Ice', work_meta='· UK · Service business', work_title='Arctic Dry Ice service management system', work_goal='Bring service requests, quotes, bookings, vehicle check-ins, updates and invoicing into one place.', work_built='A GoHighLevel record for each job, with automatic updates for the customer and the team, connected to Xero for invoicing.', work_result='Every job now has its own record and status. Customers and the team get automatic updates, and adding the Xero invoice link to a finished job sends the customer their invoice notification.', work_metrics='[{"value": "8 stages", "label": "tracked from request to invoice"}, {"value": "1 record", "label": "for every service job"}, {"value": "Automatic emails", "label": "keep customers updated as the job moves"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url='https://www.youtube.com/watch?v=VTq_HEr8ZUo', work_website_url='https://www.arcticdryice.co.uk', work_image_url=null, work_image_alt=null where slug='arctic-dry-ice-service-management';
update public.projects set work_slot='case', work_sort=4, work_kicker='Auto repair', work_visual_title='From first inquiry to the finished repair', work_visual_text=null, work_client='Executive Smash Repairs', work_meta='· AU · Vehicle repair', work_title='End-to-end repair workflow automation', work_goal='Move each repair inquiry from first contact through inspection, repair and rental car without anything falling through.', work_built='Automation for inquiries, inspections, paperwork, repair types, rental cars, reminders and internal follow-ups.', work_result='Forms now go out in order, customers are reminded automatically when paperwork is missing, and staff can see where each customer is in the repair journey. Steps that need a person stay clearly separate.', work_metrics='[{"value": "1 pipeline", "label": "for the whole repair journey"}, {"value": "Automatic reminders", "label": "when forms or paperwork are still missing"}, {"value": "Rental car path", "label": "handled automatically when it is needed"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url='https://www.youtube.com/watch?v=2M_MfXB2I5A', work_website_url='https://www.executivesmash.com.au', work_image_url=null, work_image_alt=null where slug='executive-smash-repairs-workflow-automation';
update public.projects set work_slot='case', work_sort=5, work_kicker='CRM', work_visual_title=null, work_visual_text=null, work_client='Aptoro (Ardy)', work_meta='· Direct client', work_title='Enterprise GoHighLevel CRM & AI automation', work_goal='Bring appointments, marketing, invoicing, the sales pipeline and reviews into one system.', work_built='A complete GoHighLevel set-up covering confirmations and follow-up, newsletters, referrals, feedback, invoices and Google review handling.', work_result='Appointment follow-up, newsletters, referrals, feedback, invoices and Google reviews now run on their own. Ardy said my "ability to understand the requirements and execute without delay was impressive".', work_metrics='[{"value": "12 automations", "label": "in one CRM"}, {"value": "4 tools connected", "label": "GoHighLevel, n8n, Google Drive and Google Business Profile"}, {"value": "6 areas", "label": "appointments, marketing, follow-up, invoicing, pipeline and reviews"}]'::jsonb, work_chips=array['Appointment confirmations', 'No-show follow-up', 'Newsletters', 'Facebook replies', 'Referrals', 'Customer feedback', 'Invoices', 'Google reviews']::text[], work_badges='{}'::text[], work_walkthrough_url=null, work_website_url=null, work_image_url=null, work_image_alt=null where slug='enterprise-gohighlevel-crm-and-ai-automation-system';
update public.projects set work_slot='case', work_sort=6, work_kicker='Funnels & portals', work_visual_title='Recruiting site, webinar funnel and training portal', work_visual_text=null, work_client='Virtual Sales Dream (Samantha Venegas)', work_meta='· US · Recruiting & training', work_title='Virtual Sales Dream: recruiting site, funnels & Dream Team portal', work_goal='Give a growing sales team one place to attract recruits, run webinars, track referrals and train new people.', work_built='A recruiting site, a webinar funnel, referral links, hiring and training automations, and a Dream Team training portal in GoHighLevel.', work_result='Recruiting, webinar sign-ups, referrals, hiring and training now live in one GoHighLevel account, with a training portal for the team.', work_metrics='[{"value": "5 parts built", "label": "site, webinar funnel, referral links, automations and training portal"}, {"value": "1 account", "label": "everything connected in one GoHighLevel account"}, {"value": "1 training portal", "label": "a single home for team training"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url=null, work_website_url=null, work_image_url=null, work_image_alt=null where slug='virtual-sales-dream-recruiting-training-portal';
update public.projects set work_slot='case', work_sort=7, work_kicker='Campaigns & funnels', work_visual_title='Black Friday launch pages and text campaign', work_visual_text=null, work_client='Storybook Santa Experiences (Greg Pitre)', work_meta='· US · Events', work_title='Storybook Santa: Black Friday launch & IntentQ', work_goal='Open early booking to existing clients on Black Friday and capture a presale list for 2027.', work_built='Launch pages, a countdown that sends visitors to the booking calendar, and text and email campaigns in GoHighLevel.', work_result='The clients-only Black Friday launch went live on schedule at 11:00 AM Eastern, with visitors sent straight to the booking calendar. Campaign tags keep people who already received a message out of later sends.', work_metrics='[{"value": "11:00 AM ET", "label": "the clients-only launch went live on schedule"}, {"value": "2 launch pages", "label": "Black Friday and the 2027 VIP Presale"}, {"value": "2 channels", "label": "text and email campaigns"}]'::jsonb, work_chips='{}'::text[], work_badges='{}'::text[], work_walkthrough_url=null, work_website_url=null, work_image_url=null, work_image_alt=null where slug='storybook-santa-black-friday-launch';
commit;
