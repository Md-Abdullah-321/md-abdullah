-- 022: About teaser heading fields (additive).
alter table public.home_about add column if not exists eyebrow text, add column if not exists heading text;
update public.home_about set eyebrow = 'About me', heading = 'The person who *sets it up for you.*' where eyebrow is null and heading is null;
