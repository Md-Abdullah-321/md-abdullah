-- 033: About page review fixes (data only, additive: updates to rows created in 032).
-- "Book a free call" goes to the on-page form like every other page; SEO title follows the
-- site pattern ("<Page> | Md Abdullah") and the description fits in ~150 characters.
update public.about_page set hero_cta_primary_href = '/#contact' where hero_cta_primary_href = '/contact';
update public.about_page set cta_primary_href = '/#contact' where cta_primary_href = '/contact';
update public.about_page set seo_title = 'About | Md Abdullah' where seo_title = 'About';
update public.about_page set seo_description = 'Md Abdullah is a GoHighLevel and AI automation specialist in Dhaka, helping agencies and small businesses in the US, UK and Australia stop losing leads.'
  where seo_description like 'Md Abdullah is a GoHighLevel and AI automation specialist based in Dhaka%';
