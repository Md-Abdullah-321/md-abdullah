-- 030: rewrite the privacy policy to match the site's real data flows (Sentinel REVIEW-S3 P1-1) and align the
-- terms "Ownership and handover" wording with the FAQ (P3-5). Content only; editable in /admin/legal-pages.
update public.legal_pages set last_updated = current_date, body = $body$I'm Md Abdullah, a freelance GoHighLevel, automation and voice-AI developer based in Dhaka, Bangladesh. I am the person responsible for the information collected on this website (the "controller" under UK and EU data protection law). This page explains what I collect, why, who processes it for me, and your rights.

## What I collect

**The contact form.** If you send the contact form, I collect your name, email address, the message you write and your confirmation that I may contact you.

**Messages you send me.** If you email me or message me on WhatsApp, I receive what you send and your contact details. WhatsApp is run by Meta and handles those messages under its own privacy policy.

**Analytics, only if you accept.** If you accept cookies, Google Tag Manager and Google Analytics 4 load and measure how the site is used: the pages viewed, the buttons and links used, the form steps reached (not what you type), your approximate location, browser, device and how you arrived. This is collected through cookies, including _ga and _ga_XF267LQFCZ, which identify a browser so that visits can be counted. If you decline, these tools do not load and these cookies are not set.

**Videos.** If you play a video on this site, it is served by YouTube or Cap and that provider may set its own cookies and collect data, under its own policy.

## Why I use it, and my lawful basis

- **To reply to you and arrange a call or a project.** Lawful basis: taking steps at your request before a contract, and my legitimate interest in answering enquiries.
- **To carry out project work if we work together.** Lawful basis: performing a contract.
- **To understand how the site is used and improve it (analytics).** Lawful basis: your consent. You can withdraw it at any time with "Cookie settings" in the footer.

I do not sell your information.

## Who processes it for me

These providers handle data on my behalf, under their own terms and privacy policies:

- **Supabase**: stores contact form submissions and the content of this site.
- **Resend**: sends me an email notification when you submit the contact form.
- **Vercel**: hosts and delivers this website, and sees technical request data such as your IP address.
- **Google (Tag Manager and Analytics)**: only if you accept cookies, as described above.
- **YouTube and Cap**: only if you play a video.

I am based in Bangladesh and these providers may process data in the United States or other countries. Where UK or EU data is transferred outside the UK or EU, it relies on the safeguards each provider offers, such as standard contractual clauses.

## Cookies

The only cookies this site asks you to accept are the analytics cookies described above. Until you accept, the site does not load Google Tag Manager or Google Analytics. You can change your choice at any time using "Cookie settings" in the footer, and you can also delete cookies in your browser settings.

## How long I keep it

I keep contact form submissions and project-related messages for as long as I need them to reply, do the work and keep a normal business record. I then delete or archive them when they are no longer needed. Analytics data is kept by Google for the retention period set in my Google Analytics account.

## Your rights

If the UK GDPR or EU GDPR applies to you, you have the right to access your personal data, to have it corrected or deleted, to restrict or object to how I use it, to receive it in a portable format, and to withdraw consent at any time without affecting what came before. You can also complain to your data protection authority, such as the Information Commissioner's Office in the UK.

If you are in Australia, you can ask to access or correct your personal information, and you can complain to the Office of the Australian Information Commissioner.

To use any of these rights, email me at [abdullah.dev.it@gmail.com](mailto:abdullah.dev.it@gmail.com) and I will reply.

## How to contact me

Md Abdullah
Dhaka, Bangladesh
Email: [abdullah.dev.it@gmail.com](mailto:abdullah.dev.it@gmail.com)
WhatsApp: [message me](https://wa.me/8801645739121?text=Hi%20Md%2C%20I%27d%20like%20to%20talk%20about%20my%20leads)

If I update this policy, I will change the date at the top of this page.$body$ where slug = 'privacy';

update public.legal_pages set seo_description = 'What information Md Abdullah collects on this website, which providers process it, how cookies are used, and your rights.' where slug = 'privacy';

update public.legal_pages set last_updated = current_date, body = replace(body,
 'Work is handed over when agreed invoices are paid in full. Systems are typically built in your own accounts, and you keep access to those accounts. Until payment is complete, I may withhold a final handover.',
 'Systems are built inside your own accounts, so you keep ownership of them and access to them. Until agreed invoices are paid in full, I may hold back the final handover steps, but not your access to your own accounts.')
where slug = 'terms';
