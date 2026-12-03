/**
 * Fallback copy for the site shell and root metadata.
 *
 * Every value here is only used when the matching `site_shell` / `home_hero`
 * field is missing — the database value always wins. Keep these literals in
 * one place so the public UI has a single list of non-editable fallbacks.
 */

export const DEFAULT_NAV_ARIA_LABEL = "Main";
export const DEFAULT_BRAND_HREF = "/#top";
export const DEFAULT_MENU_LABEL = "Menu";
export const DEFAULT_CLOSE_MENU_LABEL = "Close menu";
export const DEFAULT_IFRAME_TITLE = "Video";
export const DEFAULT_PLAY_LABEL = "Play video";
export const DEFAULT_STATS_ARIA_LABEL = "Track record";
export const DEFAULT_STICKY_SHOW_AFTER_PX = 700;

/** Breadcrumb root label when `legal_pages.breadcrumb_home_label` is empty. */
export const DEFAULT_BREADCRUMB_HOME_LABEL = "Home";

/** Accessible name for the breadcrumb nav (`site_shell.label_breadcrumb`). */
export const DEFAULT_BREADCRUMB_ARIA_LABEL = "Breadcrumb";

/** Cookie banner copy; fallbacks for `cookie_consent`. */
export const DEFAULT_COOKIE_CONSENT = {
  heading: "Cookies",
  body: "I use Google Tag Manager and Google Analytics to see how this site is used. They only load if you accept. Details are in the [Privacy Policy](/privacy).",
  acceptLabel: "Accept",
  declineLabel: "Decline",
  policyLabel: "Privacy Policy",
  policyHref: "/privacy",
  settingsLabel: "Cookie settings",
};

/** Branded 404 copy; fallbacks for `not_found_page`. */
export const DEFAULT_NOT_FOUND = {
  seoTitle: "Page not found | Md Abdullah",
  eyebrow: "404",
  heading: "This page *doesn't exist.*",
  body: "The link may be old, or the page may have moved. Here are two places to start from.",
  primaryLabel: "Back to the home page",
  primaryHref: "/",
  secondaryLabel: "See my work",
  secondaryHref: "/work",
};

/** /thank-you copy and contact emails; fallbacks for `thank_you_page`. */
export const DEFAULT_THANK_YOU = {
  seoTitle: "Thank you | Md Abdullah",
  eyebrow: "Message sent",
  heading: "Thank you. *I've got your message.*",
  body: "It's in my inbox now. I read every message myself, so you'll hear back from me, not a bot.",
  confirmationNote: "A confirmation is also on its way to your email.",
  stepsHeading: "What happens next",
  steps: [
    {
      title: "I read it",
      description:
        "I go through what you wrote and look at your setup before I reply.",
    },
    {
      title: "I reply within one working day",
      description:
        "I'm based in Dhaka (UTC+6) and answer Monday to Friday. Messages sent over a weekend get a reply on Monday.",
    },
    {
      title: "We talk it through",
      description:
        "If it's a fit, we book a free 30-minute call. No pitch, just a clear plan.",
    },
  ],
  workHeading: "While you wait, see how I've helped others",
  workAllLabel: "See all my work",
  workAllHref: "/work",
  primaryLabel: "Back home",
  primaryHref: "/",
  /** Used when neither the admin field nor CONTACT_EMAIL is set. */
  notifyEmail: "abdullah.dev.it@gmail.com",
  confirmEnabled: true,
  confirmSubject: "Thanks {name}, I got your message",
  confirmBody:
    "Hi {name},\n\nThanks for getting in touch. Your message reached me and I'll reply personally within one working day. I'm based in Dhaka (UTC+6) and reply Monday to Friday.\n\nIf it's urgent, just reply to this email.\n\nMd Abdullah",
};

/** Label before the formatted date on the legal pages; fallback for `site_shell.label_last_updated`. */
export const DEFAULT_LAST_UPDATED_LABEL = "Last updated:";

/** PWA / browser chrome colour; fallback for `site_settings.theme_color`. */
export const DEFAULT_THEME_COLOR = "#06100c";

/** Root metadata falls back to this when the `site_shell` SEO fields are empty. */
export const DEFAULT_SEO = {
  siteName: "Md Abdullah",
  title: "Md Abdullah | GoHighLevel & AI Automation Specialist",
  titleTemplate: "%s | Md Abdullah",
  description:
    "I set up GoHighLevel and AI phone assistants so small businesses in the US, UK and Australia never miss a lead, a call or a booking. First 30-minute call free.",
  ogTitle: "Never miss a lead, a call or a booking | Md Abdullah",
  ogDescription:
    "GoHighLevel and AI phone assistants that answer, book and follow up on every inquiry. Book a free 30-minute call.",
  ogImageUrl: "/images/redesign/og-image.png",
  ogImageAlt: "Md Abdullah: never miss a lead, a call or a booking",
};

/** Person/Project JSON-LD; fallbacks for the `site_shell.person_*` fields. */
export const DEFAULT_PERSON_JSONLD = {
  jobTitle: "GoHighLevel Automation & Integration Engineer",
  knowsAbout: [
    "GoHighLevel",
    "Business process automation",
    "CRM integrations",
    "n8n",
    "AI voice agents",
  ],
  areaServed: ["US", "GB", "AU"],
  projectAbout: "Business process automation",
};

/** Homepage section order; fallback for `home_layout` when empty/unreachable. */
export const DEFAULT_HOME_LAYOUT = [
  { key: "hero", label: "Hero" },
  { key: "proof_bar", label: "Proof bar" },
  { key: "trust", label: "Trust strip" },
  { key: "problems", label: "Problems" },
  { key: "demos", label: "Demos" },
  { key: "voice_demo", label: "Voice demo" },
  { key: "services", label: "Services" },
  { key: "case_studies", label: "Case studies" },
  { key: "reviews", label: "Reviews" },
  { key: "process", label: "Process" },
  { key: "faq", label: "FAQ" },
  { key: "about", label: "About" },
  { key: "contact", label: "Contact" },
] as const;

/** Labels rendered across the landing page; fallbacks for `site_shell.label_*`. */
export const DEFAULT_SHELL_LABELS = {
  goal: "The goal",
  built: "What I built",
  result: "Result",
  readCase: "Read the case study",
  for: "for",
  builtWith: "Built with:",
  newTab: "(opens in a new tab)",
  stars: "{n} out of 5 stars",
};

/** Case-study template copy; fallbacks for empty `case_study_page` fields. */
export const DEFAULT_CASE_STUDY_PAGE = {
  caseLabel: "Case study",
  crumbHomeLabel: "Home",
  crumbWorkLabel: "Work",
  crumbWorkHref: "/work",
  videoKicker: "Project walkthrough",
  videoPlayLabel: "Play the project walkthrough",
  snapshotTitle: "Snapshot",
  labelClient: "Client",
  labelCategory: "Category",
  labelRole: "Role",
  labelBuiltWith: "Built with",
  labelVideo: "Video",
  videoLinkLabel: "Watch walkthrough",
  labelWebsite: "Website",
  websiteLinkLabel: "Visit the client site",
  sideCtaTitle: "Have a similar problem?",
  sideCtaDefaultText:
    "Tell me what's happening. The first 30-minute call is free.",
  sideCtaLabel: "Book a free call",
  sideCtaHref: "/#contact",
  prevLabel: "Previous",
  nextLabel: "Next",
  moreEyebrow: "More work",
  moreHeading: "Keep *exploring.*",
  backLabel: "Back to all work",
  backHref: "/work",
};

/** About page copy; fallbacks for a missing `about_page` row. */
export const DEFAULT_ABOUT_PAGE = {
  id: "",
  seo_title: "About",
  seo_description:
    "Md Abdullah is a GoHighLevel and AI automation specialist based in Dhaka, helping agencies and small businesses in the US, the UK and Australia stop losing leads between their tools.",
  og_image_url: null,
  breadcrumb_label: "About",
  eyebrow: "About",
  heading: "The person who *sets it up for you.*",
  sub: "I'm Md Abdullah, a GoHighLevel and AI automation specialist based in Dhaka. For 3+ years I've helped agencies and small businesses in the US, the UK and Australia stop losing leads in the gaps between their tools.",
  hero_cta_primary_label: "Book a free call",
  hero_cta_primary_href: "/#contact",
  hero_cta_secondary_label: "Hire me on Upwork",
  hero_cta_secondary_href:
    "https://www.upwork.com/freelancers/~01af865d8b1f985f2a",
  hero_cta_secondary_new_tab: true,
  portrait_url: "/images/redesign/about-portrait.jpg",
  portrait_alt: "Md Abdullah",
  portrait_width: 460,
  portrait_height: 575,
  portrait_tag_name: "Md Abdullah",
  portrait_tag_role: "GoHighLevel & AI automation specialist",
  stats_aria_label: "Upwork track record",
  timeline_eyebrow: "How I got here",
  timeline_heading: "From software engineering to *systems that run themselves.*",
  timeline_lead:
    "I started as a software engineer, then moved into GoHighLevel and AI automation for real businesses. I now work independently, Top Rated on Upwork.",
  think_eyebrow: "How I think",
  think_heading: "Automation is not about automating *everything.*",
  think_lead:
    "The best systems take the repetitive work off your plate, so your team can spend time on the conversations and decisions that actually need a person.",
  think_body:
    "I start by understanding how the business already runs. Sometimes the answer is a CRM workflow. Sometimes it's connecting two tools. Sometimes it's a small piece of custom software. And sometimes the best answer is to leave something alone.",
  think_automate_heading: "I automate",
  think_leave_heading: "I leave with your team",
  process_eyebrow: "How it works",
  process_heading: "Simple, clear *and no jargon.*",
  process_lead: "You stay in the loop at every step, in plain English.",
  video_section_eyebrow: "Meet me first",
  video_section_heading: "A short introduction, *straight to the point.*",
  video_section_lead:
    "Who I am, what I do and how I work, with a few clips of real builds.",
  video_eyebrow: "Start here",
  video_title: "Meet Md: *what I build* and how it helps",
  video_caption: "A short introduction to who I am and how I work.",
  video_embed_url: "https://cap.so/embed/mqtf291b8cnr3ma?autoplay=1",
  video_iframe_title: "Introduction: who Md is and what he builds",
  video_play_label: "Play the introduction video",
  video_poster_url: "/images/redesign/about-intro-poster.jpg",
  background_eyebrow: "Background",
  background_heading: "Study & *languages.*",
  background_note: null,
  tools_label: "Tools I use",
  tools_body:
    "GoHighLevel, ElevenLabs, OpenAI, n8n, Make, Zapier, Twilio, Mailgun, REST APIs and webhooks, Node.js, React, Next.js, PHP and Laravel. When the no-code tools stop, I write the code.",
  cta_eyebrow: "Let's talk",
  cta_heading: "Ready to stop *missing leads?*",
  cta_lead:
    "Tell me what's slipping through. The first 30-minute call is free, and I'll tell you what I'd automate first.",
  cta_primary_label: "Book a free call",
  cta_primary_href: "/#contact",
  cta_secondary_label: "Hire me on Upwork",
  cta_secondary_href:
    "https://www.upwork.com/freelancers/~01af865d8b1f985f2a",
  cta_secondary_new_tab: true,
  updated_at: "",
};

/** Home contact form messages; fallbacks for `home_contact.error_*`. */
export const DEFAULT_HOME_CONTACT_ERRORS = {
  nameRequired: "Name is required.",
  emailRequired: "Email is required.",
  emailInvalid: "Please enter a valid email address.",
  messageRequired: "Please describe what you're trying to improve.",
  consentRequired: "Please tick the box to continue.",
  summary: "Please fix the errors above.",
  generic: "Something went wrong. Please try again or reach out directly.",
  rateLimited:
    "You have sent a few messages in a short time. Please wait a little and try again, or email me directly.",
};
