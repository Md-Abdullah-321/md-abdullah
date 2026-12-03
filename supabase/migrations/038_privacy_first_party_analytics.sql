-- 038: APPLY AT PUSH TIME (the text describes behaviour that ships with the code).
-- Privacy policy and cookie banner describe the first-party, cookieless visit counting; also clears the seeded
-- per-page breadcrumb "Home" labels so the global label (Header & Footer) wins everywhere. Idempotent.

-- 1. "Visit counts" paragraph
update public.legal_pages
set body = replace(
      body,
      E'**Videos.**',
      E'**Visit counts, without cookies.** To see how the site is used, my own server records each page view and a few actions: pressing "Book a free call" or any other link to the contact section, playing a video, clicking a link to another website (only the kind of site is kept: Upwork, WhatsApp, LinkedIn, Fiverr, GitHub, YouTube or other), and sending the contact form (only that it was sent, never what you wrote). Each record holds the page, the site you came from, any campaign tag in the link (UTM), your country (worked out from your IP address by my hosting provider), your device type and browser. To count unique visitors, a code is made from your IP address and browser details together with a secret key. The key is replaced every day (at midnight Bangladesh time) and the old key is deleted, so the code cannot be matched across days. Your IP address is passed from my server to Supabase only to make that code and is not stored. Because the code is derived from your IP address, I treat these records as pseudonymous personal data. No cookies or local storage are used for this. The records are stored in Supabase and deleted after 14 months. If your browser sends a Do Not Track or Global Privacy Control signal, I do not record your visit.\n\n**Videos.**'
    ),
    last_updated = to_char(now() at time zone 'Asia/Dhaka', 'YYYY-MM-DD')
where slug = 'privacy' and body not like '%Visit counts, without cookies%';

-- 2. Heading: only the Google part is consent based
update public.legal_pages
set body = replace(body, E'**Analytics, only if you accept.**', E'**Google Analytics, only if you accept.**')
where slug = 'privacy';

-- 3. Lawful basis
update public.legal_pages
set body = replace(
      body,
      E'- **To understand how the site is used and improve it (analytics).** Lawful basis: your consent.',
      E'- **To count visits and improve the site, without cookies.** Lawful basis: my legitimate interest in knowing how the site is used. You can object at any time with Do Not Track or Global Privacy Control, or by emailing me.\n- **To understand how the site is used with Google Analytics.** Lawful basis: your consent.'
    )
where slug = 'privacy' and body not like '%To count visits and improve the site, without cookies%';

-- 4. Processor line
update public.legal_pages
set body = replace(body, '- **Supabase**: stores contact form submissions and the content of this site.', '- **Supabase**: stores contact form submissions, the content of this site and the site''s own cookieless visit counts.')
where slug = 'privacy';

-- 5. Cookies section: the counter sets none
update public.legal_pages
set body = replace(body, E'The only cookies this site asks you to accept are the analytics cookies described above.', E'The only cookies this site asks you to accept are the Google Analytics cookies described above. The site''s own visit counting does not use cookies.')
where slug = 'privacy' and body not like '%own visit counting does not use cookies%';

-- 6. Retention
update public.legal_pages
set body = replace(body, E'Analytics data is kept by Google for the retention period set in my Google Analytics account.', E'The site''s own visit records are deleted after 14 months. Google Analytics data, if you accepted cookies, is kept by Google for the retention period set in my Google Analytics account.')
where slug = 'privacy' and body not like '%visit records are deleted after 14 months%';

-- 7. Cookie banner mentions the cookieless counter
update public.cookie_consent
set body = 'I use Google Tag Manager and Google Analytics to see how this site is used. They only load if you accept. Separately, the site counts visits without cookies; see the Privacy Policy.'
where body = 'I use Google Tag Manager and Google Analytics to see how this site is used. They only load if you accept.';

-- 8. Global breadcrumb "Home" wins: clear the seeded per-page copies (pages fall back to the global label)
update public.legal_pages set breadcrumb_home_label = null where breadcrumb_home_label = 'Home';
update public.work_page set breadcrumb_home_label = null where breadcrumb_home_label = 'Home';
update public.case_study_page set crumb_home_label = null where crumb_home_label = 'Home';
