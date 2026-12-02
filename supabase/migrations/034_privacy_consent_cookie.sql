-- 034: Privacy policy discloses the site's own consent storage (Sentinel S4 P3-9). Additive text change.
update public.legal_pages
set body = replace(
      body,
      'You can change your choice at any time using "Cookie settings" in the footer,',
      'The site also remembers your choice on your device, in a first-party cookie called rd_cookie_consent and in your browser''s local storage, so it does not ask you again. This is strictly necessary to respect your choice and does not identify you. You can change your choice at any time using "Cookie settings" in the footer,'
    ),
    last_updated = '2026-12-03'
where slug = 'privacy'
  and body not like '%rd_cookie_consent%';
