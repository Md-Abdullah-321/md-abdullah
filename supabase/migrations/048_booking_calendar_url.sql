-- 048: set Md's Google Calendar booking page. Open in a new tab; leave the
-- inline embed off (the click-to-load iframe stays available in /admin/booking).
update public.site_settings
set
  booking_url = 'https://calendar.app.google/G5UCGXvNt8g1E7626',
  booking_new_tab = true,
  booking_embed_enabled = false,
  updated_at = now();
