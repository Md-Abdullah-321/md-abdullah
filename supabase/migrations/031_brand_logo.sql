-- 031: brand logo (interlocking MA mark). Additive only.

-- Brand logo (interlocking MA mark). brand_logo_url may be an internal /images/... path or an uploaded Storage URL.
alter table public.site_shell
  add column if not exists brand_logo_url text,
  add column if not exists brand_logo_alt text;
update public.site_shell set brand_logo_url = '/images/brand/ma-mark.svg', brand_logo_alt = 'MA' where brand_logo_url is null;
