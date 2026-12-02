-- 038: Privacy policy describes the first-party, cookieless visit counting (additive text change).
update public.legal_pages
set body = replace(
      body,
      E'**Videos.**',
      E'**Visit counts, without cookies.** To see how the site is used, my own server records each page view and a few actions (such as pressing "Book a free call", playing a video, clicking a link to Upwork, WhatsApp or LinkedIn, or sending the contact form). Each record holds the page, the site you came from, any campaign tag in the link (UTM), your country (worked out from your IP address by my hosting provider), your device type and browser. To count unique visitors, a one-way code is made from your IP address and browser details together with a secret that changes every day. Your IP address itself is not stored, the code cannot be matched across days, and no cookies or local storage are used for this. These records are stored in Supabase and kept for up to 14 months. If your browser sends a Do Not Track or Global Privacy Control signal, I do not record your visit.\n\n**Videos.**'
    ),
    last_updated = to_char(now() at time zone 'Asia/Dhaka', 'YYYY-MM-DD')
where slug = 'privacy' and body not like '%Visit counts, without cookies%';

update public.legal_pages
set body = replace(
      body,
      E'- **To understand how the site is used and improve it (analytics).** Lawful basis: your consent.',
      E'- **To count visits and improve the site, without cookies.** Lawful basis: my legitimate interest in knowing how the site is used; the records are anonymous in practice and you can opt out with Do Not Track or Global Privacy Control.\n- **To understand how the site is used with Google Analytics (analytics).** Lawful basis: your consent.'
    )
where slug = 'privacy' and body not like '%To count visits and improve the site, without cookies%';

update public.legal_pages
set body = replace(body, '- **Supabase**: stores contact form submissions and the content of this site.', '- **Supabase**: stores contact form submissions, the content of this site and the site''s own cookieless visit counts.')
where slug = 'privacy';
