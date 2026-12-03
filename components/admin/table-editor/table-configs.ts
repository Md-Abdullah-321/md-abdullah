/**
 * Declarative table configuration for the landing-section editors.
 *
 * Each entry describes one editable table: its allow-listed columns (as field
 * definitions), the columns the server action may write, the list title field
 * and how new rows are seeded. The generic server action validates every write
 * against this config — table and column names from the client are never
 * trusted directly.
 */

import {
  CONTACT_ICON_OPTIONS,
  SERVICE_ICON_OPTIONS,
  SERVICE_KIND_OPTIONS,
  type FieldDef,
  type SelectOption,
} from "./field-defs";
import { DEFAULT_HOME_CONTACT_ERRORS, DEFAULT_PERSON_JSONLD } from "@/lib/content/defaults";

export interface TableConfig {
  /** Database table name (allow-listed here, never taken from the client). */
  table: string;
  /** Singular noun for buttons and confirmations. */
  noun: string;
  /** Column used as the row's visible title in the collapsed card. */
  titleField: string;
  /** Hide these fields behind "More fields" so rows stay compact. */
  compactFields?: string[];
  /** Default values applied when creating a new row. */
  defaults: Record<string, unknown>;
  fields: FieldDef[];
}

const ORDER_FIELD: FieldDef = {
  name: "sort_order",
  label: "Order",
  type: "number",
};

const PUBLISHED_FIELD: FieldDef = {
  name: "published",
  label: "Published",
  type: "boolean",
};

/* ─── Table view: the four list editors ───────────────── */

export const PROBLEMS_TABLE: TableConfig = {
  table: "home_problems",
  noun: "problem",
  titleField: "title",
  defaults: { published: true },
  fields: [
    { name: "tag", label: "Tag", type: "text", required: true, maxLength: 60, placeholder: "Missed calls" },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 160, inlineCopy: true },
    { name: "text", label: "Problem", type: "textarea", rows: 2, maxLength: 300 },
    { name: "fix", label: "What fixes it", type: "textarea", rows: 2, maxLength: 300 },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const DEMOS_TABLE: TableConfig = {
  table: "home_demos",
  noun: "demo",
  titleField: "title",
  defaults: { published: true },
  fields: [
    { name: "tag", label: "Tag", type: "text", maxLength: 60 },
    { name: "thumb_title", label: "Thumbnail caption", type: "text", maxLength: 160 },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 160, inlineCopy: true },
    { name: "description", label: "Description", type: "textarea", rows: 2, maxLength: 400 },
    { name: "href", label: "Video link", type: "url", required: true, hint: "Opens in a new tab on the public site." },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const SERVICES_TABLE: TableConfig = {
  table: "home_services",
  noun: "service",
  titleField: "title",
  compactFields: ["description", "bullets", "built_with"],
  defaults: { kind: "main", icon: "mic", published: true, bullets: [] },
  fields: [
    { name: "kind", label: "Placement", type: "select", required: true, options: SERVICE_KIND_OPTIONS },
    { name: "icon", label: "Icon", type: "select", required: true, options: SERVICE_ICON_OPTIONS },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 160, inlineCopy: true },
    { name: "outcome", label: "Outcome line", type: "textarea", rows: 2, maxLength: 240 },
    { name: "description", label: "Description", type: "textarea", rows: 3, maxLength: 600 },
    { name: "bullets", label: "Bullet points", type: "lines", rows: 4, hint: "One bullet per line." },
    { name: "built_with", label: "Built with", type: "text", maxLength: 160, hint: "Tools listed as supporting evidence." },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const PROCESS_TABLE: TableConfig = {
  table: "home_process_steps",
  noun: "step",
  titleField: "title",
  defaults: { published: true },
  fields: [
    { name: "title", label: "Title", type: "text", required: true, maxLength: 120, inlineCopy: true },
    { name: "text", label: "Step text", type: "textarea", rows: 2, maxLength: 400 },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const FAQ_TABLE: TableConfig = {
  table: "home_faqs",
  noun: "question",
  titleField: "question",
  defaults: { published: true },
  fields: [
    { name: "question", label: "Question", type: "text", required: true, maxLength: 200 },
    { name: "answer", label: "Answer", type: "textarea", rows: 3, maxLength: 1200, inlineCopy: true },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const FACTS_TABLE: TableConfig = {
  table: "home_about_facts",
  noun: "fact",
  titleField: "label",
  defaults: { published: true },
  fields: [
    { name: "label", label: "Label", type: "text", required: true, maxLength: 60, placeholder: "Experience" },
    { name: "value", label: "Value", type: "text", required: true, maxLength: 200 },
    { name: "note", label: "Note", type: "text", maxLength: 240 },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const WAYS_TABLE: TableConfig = {
  table: "home_contact_ways",
  noun: "contact option",
  titleField: "title",
  compactFields: ["description", "new_tab", "is_primary"],
  defaults: { icon: "mail", new_tab: false, is_primary: false, published: true },
  fields: [
    { name: "icon", label: "Icon", type: "select", required: true, options: CONTACT_ICON_OPTIONS },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 80 },
    { name: "description", label: "Description", type: "textarea", rows: 2, maxLength: 300 },
    { name: "href", label: "Link", type: "url", required: true, hint: "Use /path, #anchor, mailto:, tel:, http:// or https://." },
    { name: "new_tab", label: "Open in a new tab", type: "boolean" },
    { name: "is_primary", label: "Primary option", type: "boolean", hint: "Rendered with the stronger emphasis on the public page." },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const RATES_TABLE: TableConfig = {
  table: "home_contact_rates",
  noun: "rate",
  titleField: "label",
  defaults: { published: true },
  fields: [
    { name: "value", label: "Rate", type: "text", required: true, maxLength: 40, placeholder: "$15/hr" },
    { name: "label", label: "Label", type: "text", required: true, maxLength: 80, placeholder: "Direct work" },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

/* ─── Work index tables (/work) ──────────────────────── */

export const WORK_STATS_TABLE: TableConfig = {
  table: "work_stats",
  noun: "stat",
  titleField: "label",
  defaults: { published: true },
  fields: [
    {
      name: "value",
      label: "Value",
      type: "text",
      required: true,
      maxLength: 60,
      placeholder: "100%",
      inlineCopy: true,
    },
    { name: "label", label: "Label", type: "text", required: true, maxLength: 120 },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const WORK_MORE_TABLE: TableConfig = {
  table: "work_more_items",
  noun: "item",
  titleField: "title",
  defaults: { published: true },
  fields: [
    { name: "tag", label: "Tag", type: "text", maxLength: 60 },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const WORK_FINDERS_TABLE: TableConfig = {
  table: "work_finders",
  noun: "problem card",
  titleField: "title",
  defaults: { published: true },
  fields: [
    { name: "kicker", label: "Kicker", type: "text", maxLength: 60, placeholder: "Appointments" },
    { name: "title", label: "Title", type: "text", required: true, maxLength: 160 },
    { name: "text", label: "Text", type: "textarea", rows: 2, maxLength: 400 },
    { name: "link_label", label: "Link label", type: "text", maxLength: 80 },
    {
      name: "href",
      label: "Link",
      type: "url",
      required: true,
      hint: "Use /path, #anchor, http:// or https://.",
    },
    ORDER_FIELD,
    PUBLISHED_FIELD,
  ],
};

export const SECTION_TABLES: TableConfig[] = [
  PROBLEMS_TABLE,
  DEMOS_TABLE,
  SERVICES_TABLE,
  PROCESS_TABLE,
  FAQ_TABLE,
  FACTS_TABLE,
  WAYS_TABLE,
  RATES_TABLE,
  WORK_STATS_TABLE,
  WORK_MORE_TABLE,
  WORK_FINDERS_TABLE,
];

/* ─── Single-row editors: home_section_heads, about, contact ─ */

export const HEAD_FIELDS: FieldDef[] = [
  { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
  { name: "heading", label: "Heading", type: "textarea", rows: 2, maxLength: 200, inlineCopy: true },
  { name: "lead", label: "Lead paragraph", type: "textarea", rows: 2, maxLength: 400 },
  { name: "body_title", label: "Body title", type: "text", maxLength: 160 },
  { name: "body_text", label: "Body text", type: "textarea", rows: 2, maxLength: 400, inlineCopy: true },
  { name: "cta_label", label: "Button label", type: "text", maxLength: 80 },
  { name: "cta_href", label: "Button link", type: "url" },
  { name: "link_label", label: "Side link label", type: "text", maxLength: 120 },
  { name: "link_href", label: "Side link", type: "url" },
  { name: "link_note", label: "Side link note", type: "text", maxLength: 160 },
  { name: "note_text", label: "Footer note", type: "textarea", rows: 2, maxLength: 400 },
];

export const ABOUT_FIELDS: FieldDef[] = [
  { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
  { name: "heading", label: "Heading", type: "textarea", rows: 2, maxLength: 200, inlineCopy: true },
  { name: "image_url", label: "Portrait image", type: "image", hint: "Upload a file, or paste an /images/... path or https URL." },
  { name: "image_alt", label: "Portrait alt text", type: "text", maxLength: 200 },
  { name: "tag_name", label: "Name tag", type: "text", maxLength: 80 },
  { name: "tag_label", label: "Name tag subtitle", type: "text", maxLength: 120 },
  { name: "body", label: "Body", type: "textarea", rows: 8, hint: "Separate paragraphs with a blank line." },
  { name: "link_label", label: "Link label", type: "text", maxLength: 80 },
  { name: "link_href", label: "Link", type: "url" },
  { name: "tools_title", label: "Tools title", type: "text", maxLength: 80 },
  { name: "tools_text", label: "Tools list", type: "textarea", rows: 3, maxLength: 600 },
];

export const CONTACT_FIELDS: FieldDef[] = [
  { name: "email_row_text", label: "Email row text", type: "textarea", rows: 2, maxLength: 300 },
  { name: "email_row_address", label: "Email address", type: "text", maxLength: 160 },
  { name: "form_heading", label: "Form heading", type: "text", maxLength: 160, inlineCopy: true },
  { name: "form_intro", label: "Form intro", type: "textarea", rows: 2, maxLength: 400 },
  { name: "name_label", label: "Name label", type: "text", maxLength: 80 },
  { name: "name_placeholder", label: "Name placeholder", type: "text", maxLength: 120 },
  { name: "email_label", label: "Email label", type: "text", maxLength: 80 },
  { name: "email_placeholder", label: "Email placeholder", type: "text", maxLength: 120 },
  { name: "message_label", label: "Message label", type: "text", maxLength: 80 },
  { name: "message_placeholder", label: "Message placeholder", type: "text", maxLength: 400 },
  {
    name: "consent_text",
    label: "Consent text",
    type: "textarea",
    rows: 2,
    maxLength: 600,
    hint: "Supports [label](https://…) links.",
  },
  { name: "submit_label", label: "Submit button label", type: "text", maxLength: 80 },
  { name: "success_message", label: "Success message", type: "textarea", rows: 2, maxLength: 300 },
  { name: "form_note", label: "Form note", type: "text", maxLength: 240 },
  {
    name: "error_name_required",
    label: "Error: name missing",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.nameRequired,
    hint: "Shown when the name field is empty.",
  },
  {
    name: "error_email_required",
    label: "Error: email missing",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.emailRequired,
    hint: "Shown when the email field is empty.",
  },
  {
    name: "error_email_invalid",
    label: "Error: email invalid",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.emailInvalid,
    hint: "Shown when the email is filled in but malformed.",
  },
  {
    name: "error_message_required",
    label: "Error: message missing",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.messageRequired,
    hint: "Shown when the message field is empty.",
  },
  {
    name: "error_consent_required",
    label: "Error: consent missing",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.consentRequired,
    hint: "Shown when the consent checkbox is not ticked.",
  },
  {
    name: "error_summary",
    label: "Error: summary",
    type: "text",
    maxLength: 200,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.summary,
    hint: "The form-level summary shown above the fields.",
  },
  {
    name: "error_generic",
    label: "Error: unexpected failure",
    type: "text",
    maxLength: 300,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.generic,
    hint: "Shown when the submission fails for another reason.",
  },
  {
    name: "error_rate_limited",
    label: "Error: too many messages",
    type: "text",
    maxLength: 300,
    fallback: DEFAULT_HOME_CONTACT_ERRORS.rateLimited,
    hint: "Shown when the same visitor sends more than 5 messages in an hour.",
  },
];

/* ─── Work page single-row editor (/admin/work-page) ─── */

/** `work_page` fields, grouped into the cards the admin page renders. */
export interface WorkPageGroup {
  id: string;
  title: string;
  description: string;
  fields: FieldDef[];
}

export const WORK_PAGE_GROUPS: WorkPageGroup[] = [
  {
    id: "seo",
    title: "SEO",
    description: "Search title, description and the page breadcrumb.",
    fields: [
      {
        name: "seo_title",
        label: "SEO title",
        type: "text",
        maxLength: 60,
        hint: "Up to 60 characters.",
      },
      {
        name: "seo_description",
        label: "SEO description",
        type: "textarea",
        rows: 2,
        maxLength: 160,
        hint: "Up to 160 characters.",
      },
      {
        name: "breadcrumb_home_label",
        label: "Breadcrumb home label",
        type: "text",
        maxLength: 40,
        hint: "The “Home” link in the page breadcrumb.",
      },
      {
        name: "breadcrumb_label",
        label: "Breadcrumb current label",
        type: "text",
        maxLength: 40,
        hint: "Shown after the breadcrumb slash.",
      },
      {
        name: "og_image_url",
        label: "OG image",
        type: "image",
        hint: "Shown when /work is shared. Falls back to the site OG image. Ideally 1200×630.",
      },
    ],
  },
  {
    id: "hero",
    title: "Hero",
    description: "Eyebrow, headline (supports *italic green*) and the intro paragraph.",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "sub",
        label: "Intro paragraph",
        type: "textarea",
        rows: 3,
        maxLength: 600,
      },
    ],
  },
  {
    id: "labels",
    title: "Labels",
    description: "The small labels used on the featured and case cards.",
    fields: [
      { name: "featured_badge_label", label: "Featured badge", type: "text", maxLength: 60 },
      { name: "read_label", label: "“Read” link label", type: "text", maxLength: 60 },
      { name: "walkthrough_label", label: "Walkthrough link label", type: "text", maxLength: 60 },
      { name: "website_label", label: "Website link label", type: "text", maxLength: 60 },
    ],
  },
  {
    id: "more",
    title: "More from the 54",
    description: "The light “More projects” block heading.",
    fields: [
      { name: "more_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "more_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "more_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
    ],
  },
  {
    id: "finder",
    title: "Find the closest match",
    description: "The “Start from your problem” cards heading.",
    fields: [
      { name: "finder_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "finder_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "finder_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
    ],
  },
  {
    id: "demos",
    title: "Demos",
    description:
      "The “See it working” heading. The demo cards themselves come from the homepage video demos.",
    fields: [
      { name: "demos_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "demos_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "demos_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
    ],
  },
  {
    id: "cta",
    title: "CTA band",
    description: "The dark “Let’s talk” band at the bottom of the page.",
    fields: [
      { name: "cta_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "cta_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "cta_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
      { name: "cta_primary_label", label: "Primary button label", type: "text", maxLength: 80 },
      {
        name: "cta_primary_href",
        label: "Primary button link",
        type: "url",
        hint: "Use /path, #anchor, mailto:, http:// or https://.",
      },
      { name: "cta_secondary_label", label: "Secondary button label", type: "text", maxLength: 80 },
      {
        name: "cta_secondary_href",
        label: "Secondary button link",
        type: "url",
        hint: "Use /path, #anchor, mailto:, http:// or https://.",
      },
      { name: "cta_secondary_new_tab", label: "Open secondary button in a new tab", type: "boolean" },
    ],
  },
];

/** Flat allow-list of `work_page` columns (every group's fields). */
export const WORK_PAGE_FIELDS: FieldDef[] = WORK_PAGE_GROUPS.flatMap(
  (group) => group.fields,
);

/* ─── About page single-row editor (/admin/about) ────── */

export interface AboutPageGroup {
  id: string;
  title: string;
  description: string;
  fields: FieldDef[];
}

const ABOUT_HREF_HINT = "Use /path, #anchor, mailto:, http:// or https://.";

export const ABOUT_PAGE_GROUPS: AboutPageGroup[] = [
  {
    id: "hero",
    title: "Hero",
    description:
      "Breadcrumb, eyebrow, headline and intro, the two buttons, portrait image and the name/role tag over it.",
    fields: [
      {
        name: "breadcrumb_label",
        label: "Breadcrumb current label",
        type: "text",
        maxLength: 40,
        hint: "Shown after the breadcrumb slash and in the BreadcrumbList structured data.",
      },
      { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "sub",
        label: "Intro paragraph",
        type: "textarea",
        rows: 3,
        maxLength: 600,
      },
      {
        name: "hero_cta_primary_label",
        label: "Primary button label",
        type: "text",
        maxLength: 80,
      },
      {
        name: "hero_cta_primary_href",
        label: "Primary button link",
        type: "url",
        maxLength: 300,
        hint: ABOUT_HREF_HINT,
      },
      {
        name: "hero_cta_secondary_label",
        label: "Secondary button label",
        type: "text",
        maxLength: 80,
      },
      {
        name: "hero_cta_secondary_href",
        label: "Secondary button link",
        type: "url",
        maxLength: 300,
        hint: ABOUT_HREF_HINT,
      },
      {
        name: "hero_cta_secondary_new_tab",
        label: "Open secondary button in a new tab",
        type: "boolean",
      },
      {
        name: "stats_aria_label",
        label: "Stats strip aria-label",
        type: "text",
        maxLength: 120,
        hint: "Accessible name for the track-record strip under the hero.",
      },
      {
        name: "portrait_url",
        label: "Portrait image",
        type: "image",
        hint: "Upload a file, or paste an /images/... path or https URL.",
      },
      {
        name: "portrait_alt",
        label: "Portrait alt text",
        type: "text",
        maxLength: 200,
        hint: "Leave empty only if the photo is purely decorative.",
      },
      {
        name: "portrait_width",
        label: "Portrait width (px)",
        type: "number",
        min: 100,
        max: 4000,
        hint: "Intrinsic width for the image. Between 100 and 4000.",
      },
      {
        name: "portrait_height",
        label: "Portrait height (px)",
        type: "number",
        min: 100,
        max: 4000,
        hint: "Intrinsic height for the image. Between 100 and 4000.",
      },
      {
        name: "portrait_tag_name",
        label: "Name tag",
        type: "text",
        maxLength: 80,
      },
      {
        name: "portrait_tag_role",
        label: "Name tag role",
        type: "text",
        maxLength: 120,
      },
    ],
  },
  {
    id: "timeline",
    title: "Timeline",
    description: "The “How I got here” heading. The entries are edited below.",
    fields: [
      { name: "timeline_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "timeline_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "timeline_lead",
        label: "Lead",
        type: "textarea",
        rows: 2,
        maxLength: 400,
      },
    ],
  },
  {
    id: "think",
    title: "How I think",
    description: "Section heading and intro, plus the two list-card headings.",
    fields: [
      { name: "think_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "think_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "think_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
      {
        name: "think_body",
        label: "Second paragraph",
        type: "textarea",
        rows: 4,
        maxLength: 600,
      },
      {
        name: "think_automate_heading",
        label: "“I automate” card heading",
        type: "text",
        maxLength: 80,
      },
      {
        name: "think_leave_heading",
        label: "“I leave with your team” card heading",
        type: "text",
        maxLength: 80,
      },
    ],
  },
  {
    id: "process",
    title: "How it works",
    description: "The four-step process heading. Steps are edited below.",
    fields: [
      { name: "process_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "process_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "process_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
    ],
  },
  {
    id: "video",
    title: "Intro video",
    description: "The “Meet me first” section heading and the click-to-play player.",
    fields: [
      {
        name: "video_section_eyebrow",
        label: "Section eyebrow",
        type: "text",
        maxLength: 80,
      },
      {
        name: "video_section_heading",
        label: "Section heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "video_section_lead",
        label: "Section lead",
        type: "textarea",
        rows: 2,
        maxLength: 400,
      },
      { name: "video_eyebrow", label: "Video eyebrow", type: "text", maxLength: 80 },
      {
        name: "video_title",
        label: "Video title",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "video_caption",
        label: "Video caption",
        type: "textarea",
        rows: 2,
        maxLength: 300,
      },
      {
        name: "video_embed_url",
        label: "Embed URL",
        type: "url",
        maxLength: 500,
        hint: "Must be an https:// embed URL (Cap, YouTube, Loom…). Leave empty to hide the player.",
      },
      {
        name: "video_iframe_title",
        label: "Iframe title",
        type: "text",
        maxLength: 160,
        hint: "Accessible name for the player. Describe the video.",
      },
      {
        name: "video_play_label",
        label: "Play button label",
        type: "text",
        maxLength: 120,
      },
      {
        name: "video_poster_url",
        label: "Poster image",
        type: "image",
        hint: "Shown before playback. Upload a file or paste a path / https URL.",
      },
    ],
  },
  {
    id: "background",
    title: "Background",
    description:
      "The study & languages heading, the optional note under the cards, and the “Tools I use” disclosure.",
    fields: [
      {
        name: "background_eyebrow",
        label: "Eyebrow",
        type: "text",
        maxLength: 80,
      },
      {
        name: "background_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      {
        name: "background_note",
        label: "Note under the cards",
        type: "textarea",
        rows: 2,
        maxLength: 300,
        hint: "Optional. When empty, nothing is rendered.",
      },
      { name: "tools_label", label: "Tools disclosure label", type: "text", maxLength: 80 },
      {
        name: "tools_body",
        label: "Tools body",
        type: "textarea",
        rows: 3,
        maxLength: 800,
      },
    ],
  },
  {
    id: "cta",
    title: "CTA band",
    description: "The dark “Let’s talk” band at the bottom of the page.",
    fields: [
      { name: "cta_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "cta_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "cta_lead", label: "Lead", type: "textarea", rows: 2, maxLength: 400 },
      { name: "cta_primary_label", label: "Primary button label", type: "text", maxLength: 80 },
      {
        name: "cta_primary_href",
        label: "Primary button link",
        type: "url",
        maxLength: 300,
        hint: ABOUT_HREF_HINT,
      },
      { name: "cta_secondary_label", label: "Secondary button label", type: "text", maxLength: 80 },
      {
        name: "cta_secondary_href",
        label: "Secondary button link",
        type: "url",
        maxLength: 300,
        hint: ABOUT_HREF_HINT,
      },
      {
        name: "cta_secondary_new_tab",
        label: "Open secondary button in a new tab",
        type: "boolean",
      },
    ],
  },
  {
    id: "seo",
    title: "SEO",
    description: "Search title, description and the social sharing image for /about.",
    fields: [
      {
        name: "seo_title",
        label: "SEO title",
        type: "text",
        maxLength: 60,
        hint: "Up to 60 characters.",
      },
      {
        name: "seo_description",
        label: "SEO description",
        type: "textarea",
        rows: 2,
        maxLength: 160,
        hint: "Up to 160 characters.",
      },
      {
        name: "og_image_url",
        label: "OG image",
        type: "image",
        hint: "Shown when /about is shared. Falls back to the site OG image. Ideally 1200×630.",
      },
    ],
  },
];

/** Flat allow-list of every `about_page` column, per group. */
export const ABOUT_PAGE_FIELDS: FieldDef[] = ABOUT_PAGE_GROUPS.flatMap(
  (group) => group.fields,
);

/* ─── SEO & structured data (/admin/seo) ─────────────── */

/** `site_shell` SEO/JSON-LD fields, grouped into the cards /admin/seo renders. */
export interface SeoGroup {
  id: string;
  title: string;
  description: string;
  fields: FieldDef[];
}

export const SITE_SEO_GROUPS: SeoGroup[] = [
  {
    id: "person",
    title: "Person (About page structured data)",
    description:
      "The Person JSON-LD on /about. The About page’s own name-tag role overrides the job title when it is set.",
    fields: [
      {
        name: "person_job_title",
        label: "Job title",
        type: "text",
        maxLength: 160,
        fallback: DEFAULT_PERSON_JSONLD.jobTitle,
        hint: "Used when the About page has no name-tag role. Falls back to the built-in default.",
      },
      {
        name: "person_knows_about",
        label: "Knows about",
        type: "lines",
        rows: 5,
        hint: "One topic per line. Leave empty to use the built-in list.",
      },
      {
        name: "person_area_served",
        label: "Areas served",
        type: "lines",
        rows: 3,
        hint: "ISO country codes, one per line (e.g. US). Leave empty to use the built-in list.",
      },
    ],
  },
  {
    id: "project",
    title: "Case-study structured data",
    description:
      "The “about” topic on every case-study CreativeWork JSON-LD.",
    fields: [
      {
        name: "project_jsonld_about",
        label: "“About” topic",
        type: "text",
        maxLength: 160,
        fallback: DEFAULT_PERSON_JSONLD.projectAbout,
        hint: "Falls back to the built-in default when empty.",
      },
    ],
  },
  {
    id: "social",
    title: "SEO & social sharing",
    description:
      "The site-wide page title, meta description and the link preview shown by Google, Slack, WhatsApp and X.",
    fields: [
      {
        name: "seo_title",
        label: "SEO title",
        type: "text",
        maxLength: 60,
        counter: 60,
        hint: "Search results truncate longer titles.",
      },
      {
        name: "seo_title_template",
        label: "Title template",
        type: "text",
        maxLength: 120,
        placeholder: "%s | Md Abdullah",
        hint: "Applied to inner pages. Use %s for the page title.",
      },
      {
        name: "seo_description",
        label: "Meta description",
        type: "textarea",
        rows: 3,
        maxLength: 160,
        counter: 160,
        hint: "Search results truncate longer descriptions.",
      },
      {
        name: "og_title",
        label: "OG title",
        type: "text",
        maxLength: 120,
        hint: "Link-preview headline. Falls back to the SEO title.",
      },
      {
        name: "og_description",
        label: "OG description",
        type: "text",
        maxLength: 200,
        hint: "Link-preview text. Falls back to the meta description.",
      },
      {
        name: "og_image_url",
        label: "OG image",
        type: "image",
        hint: "Shown when a page is shared. Ideally 1200×630.",
      },
      {
        name: "og_image_alt",
        label: "OG image alt text",
        type: "text",
        maxLength: 200,
      },
    ],
  },
];

/** Flat allow-list of every `site_shell` SEO/JSON-LD column. */
export const SITE_SEO_FIELDS: FieldDef[] = SITE_SEO_GROUPS.flatMap(
  (group) => group.fields,
);

/* ─── About page child rows (about_items) ────────────── */

export interface AboutItemConfig {
  kind: string;
  noun: string;
  titleField: string;
  fields: FieldDef[];
}

const STAT_FIELDS: FieldDef[] = [
  {
    name: "title",
    label: "Value",
    type: "text",
    required: true,
    maxLength: 60,
    placeholder: "100%",
    inlineCopy: true,
    hint: "Use *asterisks* for the green italic.",
  },
  {
    name: "body",
    label: "Label",
    type: "text",
    required: true,
    maxLength: 120,
  },
];

export const ABOUT_ITEM_CONFIGS: Record<string, AboutItemConfig> = {
  stat: {
    kind: "stat",
    noun: "stat",
    titleField: "title",
    fields: STAT_FIELDS,
  },
  meta: {
    kind: "meta",
    noun: "meta line",
    titleField: "title",
    fields: [
      {
        name: "title",
        label: "Meta line",
        type: "text",
        required: true,
        maxLength: 120,
        inlineCopy: true,
        hint: "Use **double asterisks** to bold part of the line.",
      },
    ],
  },
  timeline: {
    kind: "timeline",
    noun: "timeline entry",
    titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 160 },
      {
        name: "kicker",
        label: "Small green line",
        type: "text",
        maxLength: 120,
        hint: "The role or status line under the title.",
      },
      { name: "body", label: "Body", type: "textarea", rows: 3, maxLength: 600 },
    ],
  },
  automate: {
    kind: "automate",
    noun: "automate bullet",
    titleField: "title",
    fields: [
      { name: "title", label: "Bullet", type: "text", required: true, maxLength: 160 },
    ],
  },
  leave: {
    kind: "leave",
    noun: "leave bullet",
    titleField: "title",
    fields: [
      { name: "title", label: "Bullet", type: "text", required: true, maxLength: 160 },
    ],
  },
  step: {
    kind: "step",
    noun: "step",
    titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 120 },
      { name: "body", label: "Step text", type: "textarea", rows: 2, maxLength: 400 },
    ],
  },
  background: {
    kind: "background",
    noun: "background card",
    titleField: "title",
    fields: [
      {
        name: "kicker",
        label: "Small label",
        type: "text",
        maxLength: 80,
        placeholder: "Now studying",
      },
      { name: "title", label: "Title", type: "text", required: true, maxLength: 160 },
      { name: "body", label: "Detail line", type: "text", maxLength: 240 },
    ],
  },
};

export const HEAD_KEYS: { key: string; label: string; description: string }[] = [
  { key: "problems", label: "Problems", description: "“Sound familiar?” — the pain points block." },
  { key: "demos", label: "Video demos", description: "“See it working” — the demo gallery." },
  { key: "services", label: "Services", description: "“Three things that win back time.”" },
  { key: "work", label: "Featured work", description: "“Real systems for real businesses.”" },
  { key: "reviews", label: "Client reviews", description: "“What clients say.”" },
  { key: "process", label: "Process", description: "“Simple, clear and no jargon.”" },
  { key: "faq", label: "FAQ", description: "“Before you get in touch.”" },
  { key: "contact", label: "Contact", description: "“Ready to stop missing leads?”" },
];

/**
 * Only expose the heading fields each section actually renders, so editors
 * cannot fill in copy that never appears on the page.
 */
const BASE_HEAD_FIELD_NAMES = ["eyebrow", "heading", "lead"];

export const HEAD_FIELD_NAMES_BY_KEY: Record<string, string[]> = {
  problems: BASE_HEAD_FIELD_NAMES,
  process: BASE_HEAD_FIELD_NAMES,
  faq: BASE_HEAD_FIELD_NAMES,
  services: BASE_HEAD_FIELD_NAMES,
  contact: BASE_HEAD_FIELD_NAMES,
  demos: [...BASE_HEAD_FIELD_NAMES, "link_note", "link_label", "link_href"],
  work: [...BASE_HEAD_FIELD_NAMES, "cta_label", "cta_href"],
  reviews: [
    ...BASE_HEAD_FIELD_NAMES,
    "body_title",
    "body_text",
    "cta_label",
    "cta_href",
    "link_label",
    "link_href",
    "note_text",
  ],
};

export function headFieldsForKey(key: string): FieldDef[] {
  const names = HEAD_FIELD_NAMES_BY_KEY[key];
  if (!names) return HEAD_FIELDS;
  const allowed = new Set(names);
  return HEAD_FIELDS.filter((field) => allowed.has(field.name));
}

export type { FieldDef, SelectOption };
