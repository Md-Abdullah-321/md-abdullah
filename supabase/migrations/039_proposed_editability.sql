-- 039 PROPOSED: editability gaps that need a NEW column. Additive only.
-- NOT APPLIED. For the parent to review and run. Every seed uses the exact value
-- that is currently hard-coded, so the public site does not change.
--
-- Items covered (see .cc-ref/AUDIT-EDITABILITY.md):
--   * "Last updated:" label on /privacy and /terms
--   * PWA / browser chrome theme colour (manifest + viewport themeColor)
-- Other audit items (sitemap entries, robots rules) are documented but left as
-- deployment-invariant config, not seeded here.

-- Global "Last updated:" label shown above the date on legal pages.
alter table public.site_shell
  add column if not exists label_last_updated text;
update public.site_shell set
  label_last_updated = coalesce(label_last_updated, 'Last updated:');

-- PWA background/theme colour. Single value used by manifest + viewport.
alter table public.site_settings
  add column if not exists theme_color text;
update public.site_settings set
  theme_color = coalesce(theme_color, '#06100c');
