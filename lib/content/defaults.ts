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

/** Label before the formatted date on the legal pages (not stored in the DB). */
export const DEFAULT_LAST_UPDATED_LABEL = "Last updated:";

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

/** Home contact form messages; fallbacks for `home_contact.error_*`. */
export const DEFAULT_HOME_CONTACT_ERRORS = {
  nameRequired: "Name is required.",
  emailRequired: "Email is required.",
  emailInvalid: "Please enter a valid email address.",
  messageRequired: "Please describe what you're trying to improve.",
  consentRequired: "Please tick the box to continue.",
  summary: "Please fix the errors above.",
  generic: "Something went wrong. Please try again or reach out directly.",
};
