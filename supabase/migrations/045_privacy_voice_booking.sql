-- 045: privacy policy lists the two new click-to-load third parties (voice demo, booking calendar).
-- Idempotent; last_updated is left as is.
update public.legal_pages
set body = replace(
  body,
  E'- **YouTube and Cap**: only if you play a video.\n',
  E'- **YouTube and Cap**: only if you play a video.\n- **ElevenLabs**: only if you start the voice demo; it processes your voice for that call.\n- **Google Calendar**: only if you open the booking calendar.\n'
)
where slug = 'privacy'
  and position('**ElevenLabs**' in body) = 0;
