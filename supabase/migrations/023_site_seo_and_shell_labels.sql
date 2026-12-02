-- 023: Section 1 review fixes (additive). SEO + Open Graph settings, remaining shell literals, hero CTA tab flag.
alter table public.site_shell
  add column if not exists seo_title text,
  add column if not exists seo_title_template text,
  add column if not exists seo_description text,
  add column if not exists og_title text,
  add column if not exists og_description text,
  add column if not exists og_image_url text,
  add column if not exists og_image_alt text,
  add column if not exists nav_aria_label text not null default 'Main',
  add column if not exists brand_href text not null default '/#top',
  add column if not exists close_menu_label text not null default 'Close menu',
  add column if not exists mobile_cta_label text,
  add column if not exists sticky_show_after_px integer not null default 700 check (sticky_show_after_px between 0 and 5000);

alter table public.home_hero
  add column if not exists primary_cta_new_tab boolean not null default false;

update public.site_shell set
  seo_title = coalesce(seo_title, 'Md Abdullah | GoHighLevel & AI Automation Specialist'),
  seo_title_template = coalesce(seo_title_template, '%s | Md Abdullah'),
  seo_description = coalesce(seo_description, 'I set up GoHighLevel and AI phone assistants so small businesses in the US, UK and Australia never miss a lead, a call or a booking. Your first 30-minute call is free.'),
  og_title = coalesce(og_title, 'Never miss a lead, a call or a booking | Md Abdullah'),
  og_description = coalesce(og_description, 'GoHighLevel and AI phone assistants that answer, book and follow up on every inquiry. Book a free 30-minute call.'),
  og_image_url = coalesce(og_image_url, '/images/redesign/og-image.png'),
  og_image_alt = coalesce(og_image_alt, 'Md Abdullah: never miss a lead, a call or a booking');

-- Footer "Pages" now mirrors the header (same anchors, same order).
update public.nav_links set href = '/#work'    where area = 'footer_pages' and label = 'Work'    and href = '/work';
update public.nav_links set href = '/#about'   where area = 'footer_pages' and label = 'About'   and href = '/about';
update public.nav_links set href = '/#contact' where area = 'footer_pages' and label = 'Contact' and href = '/contact';
insert into public.nav_links (area, label, href, sort_order, published)
select 'footer_pages', 'FAQ', '/#faq', 5, true
where not exists (select 1 from public.nav_links where area = 'footer_pages' and label = 'FAQ');
update public.nav_links set sort_order = 6 where area = 'footer_pages' and label = 'About';
update public.nav_links set sort_order = 7 where area = 'footer_pages' and label = 'Contact';
