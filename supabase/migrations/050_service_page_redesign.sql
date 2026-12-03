-- 050: structured service-page fields (hero visual, icon cards) and
-- platform-neutral voice AI copy (Vapi, ElevenLabs, GoHighLevel Voice AI).
-- Additive. Existing who_for / deliverables text arrays are kept in sync.
-- All copy remains editable from /admin/service-pages and /admin/voice-demo.

alter table public.service_pages
  add column if not exists hero_visual text not null default 'crm',
  add column if not exists who_for_items jsonb not null default '[]'::jsonb,
  add column if not exists deliverable_items jsonb not null default '[]'::jsonb;

-- ── GoHighLevel ──────────────────────────────────────────
update public.service_pages set
  hero_visual = 'pipeline',
  who_for_items = '[
    {"icon":"crm","title":"Businesses whose new leads never reach the CRM, or reach it and then sit"},
    {"icon":"clock","title":"Teams whose follow-up depends on someone remembering"},
    {"icon":"layers","title":"Agencies moving accounts and sub-accounts, or coming over from HubSpot"},
    {"icon":"alert","title":"Anyone with workflows that fire twice or not at all"}
  ]'::jsonb,
  deliverable_items = '[
    {"icon":"crm","title":"Pipelines, custom fields and objects","description":"Set up so they match your sales process."},
    {"icon":"calendar","title":"Calendars and appointment workflows","description":"Confirmations, reminders, cancellations and no-shows."},
    {"icon":"mail","title":"Sold and not-sold follow-up","description":"Follow-up by SMS and email."},
    {"icon":"payments","title":"Forms, calendars and payments","description":"Sync into the right contact."},
    {"icon":"migrate","title":"HubSpot to GoHighLevel migration","description":"Plus agency account and sub-account moves."},
    {"icon":"wrench","title":"Workflow fixes","description":"Fixes for workflows that fire twice or not at all."},
    {"icon":"notes","title":"Handover notes","description":"Notes your team can follow."}
  ]'::jsonb,
  updated_at = now()
where slug = 'gohighlevel';

-- ── Automation ───────────────────────────────────────────
update public.service_pages set
  hero_visual = 'flow',
  who_for_items = '[
    {"icon":"plug","title":"Businesses whose forms, calendars and payments don''t sync"},
    {"icon":"repeat","title":"Teams copying data between apps by hand"},
    {"icon":"alert","title":"Anyone paying for a Zapier or Make chain that breaks quietly"},
    {"icon":"code","title":"Agencies that need a custom integration GoHighLevel does not offer"}
  ]'::jsonb,
  deliverable_items = '[
    {"icon":"workflow","title":"n8n, Make or Zapier workflows","description":"For your repetitive steps."},
    {"icon":"plug","title":"REST API, webhook and OAuth integrations","description":"Between the apps you already use."},
    {"icon":"code","title":"Custom webhook handlers and middleware","description":"Node.js or JavaScript when a no-code tool is not enough."},
    {"icon":"connect","title":"Direct integrations","description":"Without Zapier or Make where that is more reliable."},
    {"icon":"document","title":"Call recordings transcribed with OpenAI","description":"Saved as notes on the right contact."},
    {"icon":"notes","title":"Handover notes","description":"Notes your team can follow."}
  ]'::jsonb,
  updated_at = now()
where slug = 'automation';

-- ── AI voice agents (platform-neutral copy) ──────────────
update public.service_pages set
  hero_visual = 'voice',
  card_summary = 'Voice agents built on Vapi, ElevenLabs or GoHighLevel Voice AI, wired into GoHighLevel and n8n, so calls turn into contacts, notes and booked appointments.',
  intro = 'I build AI voice agents on Vapi, ElevenLabs or GoHighLevel Voice AI — whichever fits your stack — and connect them to GoHighLevel and n8n, so a call ends up as a contact, a note and a next step instead of a recording nobody reads.',
  who_for_items = '[
    {"icon":"phone","title":"Businesses that miss calls or follow up on them too late"},
    {"icon":"layers","title":"Agencies selling voice AI to their own clients"},
    {"icon":"connect","title":"Teams whose AI tools sit beside the CRM instead of inside the process"}
  ]'::jsonb,
  deliverables = array[
    'A voice agent set up for your use case, built on Vapi, ElevenLabs or GoHighLevel Voice AI — whichever fits your stack',
    'Connection to GoHighLevel and n8n so calls create and update contacts',
    'Call recordings transcribed with OpenAI and saved as notes on the right contact',
    'For agencies: purchase webhook, entitlement tracking and sub-account setup for each new client',
    'Voice agent configuration and QA before it goes live',
    'Handover notes your team can follow'
  ],
  deliverable_items = '[
    {"icon":"mic","title":"A voice agent for your use case","description":"Built on Vapi, ElevenLabs or GoHighLevel Voice AI — whichever fits your stack."},
    {"icon":"crm","title":"Connected to GoHighLevel and n8n","description":"So calls create and update contacts."},
    {"icon":"document","title":"Call recordings transcribed with OpenAI","description":"Saved as notes on the right contact."},
    {"icon":"layers","title":"Agency client set-up","description":"Purchase webhook, entitlement tracking and sub-account setup for each new client."},
    {"icon":"check","title":"Configuration and QA","description":"Voice agent configuration and QA before it goes live."},
    {"icon":"notes","title":"Handover notes","description":"Notes your team can follow."}
  ]'::jsonb,
  tools = array['Vapi','ElevenLabs','GoHighLevel Voice AI','GoHighLevel','n8n','Twilio','OpenAI'],
  faqs = (
    select coalesce(jsonb_agg(
      case
        when elem->>'q' = 'Which voice AI platform do you use?'
          then jsonb_set(elem, '{a}', to_jsonb('I build voice agents on Vapi, ElevenLabs or GoHighLevel Voice AI — whichever fits your stack — and connect them to GoHighLevel, n8n and Twilio.'::text))
        else elem
      end
    ), faqs)
    from jsonb_array_elements(faqs) as elem
  ),
  seo_title = 'AI Voice Agents on Vapi, ElevenLabs & GoHighLevel',
  seo_description = 'Voice agents built on Vapi, ElevenLabs or GoHighLevel Voice AI, connected to GoHighLevel and n8n, so calls become contacts, notes and booked appointments.',
  updated_at = now()
where slug = 'ai-voice-agents';

-- Home page voice demo section (admin-editable from /admin/voice-demo)
update public.voice_demo set
  intro = 'Short recorded calls with receptionists I set up for businesses, built on Vapi, ElevenLabs or GoHighLevel Voice AI — whichever fits your stack. Press play — the audio loads only when you do.',
  updated_at = now()
where id = 1;

-- Home services card "built with" line, only if it still has the original two-platform list
update public.home_services set
  built_with = 'Vapi, ElevenLabs, GoHighLevel Voice AI'
where kind = 'main'
  and icon = 'mic'
  and built_with = 'ElevenLabs, GoHighLevel Voice AI';
