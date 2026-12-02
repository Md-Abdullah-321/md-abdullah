import type { FieldDef } from "@/components/admin/table-editor/field-defs";

/**
 * Field definitions for the case-study admin editors.
 *
 * Shared by the client forms and the server actions so the form and the trust
 * boundary never drift apart. Block fields are not here — they are generated
 * from `lib/content/case-study-blocks.ts`.
 */

export interface FieldGroup {
  id: string;
  title: string;
  description: string;
  fields: FieldDef[];
}

/* ─── Page template (single `case_study_page` row) ────── */

const HREF_HINT = "Use /path, #anchor, http:// or https://.";

export const CASE_STUDY_PAGE_GROUPS: FieldGroup[] = [
  {
    id: "labels",
    title: "Labels & breadcrumbs",
    description:
      "The case badge and the breadcrumb trail above the headline. Leave a field empty to use the built-in default.",
    fields: [
      { name: "case_label", label: "Case badge label", type: "text", maxLength: 60 },
      { name: "crumb_home_label", label: "Breadcrumb home label", type: "text", maxLength: 40 },
      { name: "crumb_work_label", label: "Breadcrumb work label", type: "text", maxLength: 40 },
      {
        name: "crumb_work_href",
        label: "Breadcrumb work link",
        type: "url",
        maxLength: 300,
        hint: HREF_HINT,
      },
    ],
  },
  {
    id: "video",
    title: "Video",
    description: "The walkthrough player labels in the hero.",
    fields: [
      { name: "video_kicker", label: "Video kicker", type: "text", maxLength: 80 },
      { name: "video_play_label", label: "Play button label", type: "text", maxLength: 80 },
      { name: "label_video", label: "Snapshot video label", type: "text", maxLength: 40 },
      { name: "video_link_label", label: "Snapshot video link label", type: "text", maxLength: 60 },
    ],
  },
  {
    id: "snapshot",
    title: "Snapshot labels",
    description: "The labels on the facts card beside the study.",
    fields: [
      { name: "snapshot_title", label: "Snapshot card title", type: "text", maxLength: 60 },
      { name: "label_client", label: "Client label", type: "text", maxLength: 40 },
      { name: "label_category", label: "Category label", type: "text", maxLength: 40 },
      { name: "label_role", label: "Role label", type: "text", maxLength: 40 },
      { name: "label_built_with", label: "Built-with label", type: "text", maxLength: 40 },
    ],
  },
  {
    id: "cta",
    title: "Sidebar CTA",
    description: "The dark call-to-action card in the study sidebar.",
    fields: [
      { name: "side_cta_title", label: "CTA title", type: "text", maxLength: 120 },
      {
        name: "side_cta_default_text",
        label: "Default CTA text",
        type: "textarea",
        rows: 3,
        maxLength: 400,
        hint: "Used when a study leaves its own sidebar text empty.",
      },
      { name: "side_cta_label", label: "Button label", type: "text", maxLength: 60 },
      { name: "side_cta_href", label: "Button link", type: "url", maxLength: 300, hint: HREF_HINT },
    ],
  },
  {
    id: "more",
    title: "Prev/Next & More-work section",
    description: "The dark “keep exploring” block at the end of each study.",
    fields: [
      { name: "prev_label", label: "Previous label", type: "text", maxLength: 40 },
      { name: "next_label", label: "Next label", type: "text", maxLength: 40 },
      { name: "more_eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
      {
        name: "more_heading",
        label: "Heading",
        type: "textarea",
        rows: 2,
        maxLength: 200,
        inlineCopy: true,
      },
      { name: "back_label", label: "Back link label", type: "text", maxLength: 60 },
      { name: "back_href", label: "Back link", type: "url", maxLength: 300, hint: HREF_HINT },
    ],
  },
];

/** Flat, ordered allow-list of every `case_study_page` column. */
export const CASE_STUDY_PAGE_FIELDS: FieldDef[] = CASE_STUDY_PAGE_GROUPS.flatMap(
  (group) => group.fields,
);

/* ─── Study editor: Basics ────────────────────────────── */

export const STUDY_BASICS_FIELDS: FieldDef[] = [
  { name: "published", label: "Published", type: "boolean" },
  { name: "crumb_label", label: "Breadcrumb label", type: "text", maxLength: 60 },
  {
    name: "badges",
    label: "Badges",
    type: "lines",
    rows: 3,
    hint: "One badge per line.",
  },
  {
    name: "headline",
    label: "Headline",
    type: "text",
    required: true,
    maxLength: 200,
    counter: 200,
    inlineCopy: true,
    hint: "The study’s H1. Supports *italic green* emphasis.",
  },
  { name: "intro", label: "Intro", type: "textarea", rows: 4, maxLength: 1500 },
];

/* ─── Study editor: Video ─────────────────────────────── */

export const STUDY_VIDEO_FIELDS: FieldDef[] = [
  {
    name: "video_url",
    label: "Video URL",
    type: "youtube",
    hint: "A YouTube watch, share (youtu.be) or embed URL. Leave empty to hide the player.",
  },
  {
    name: "video_poster_url",
    label: "Poster image",
    type: "image",
    hint: "Decorative poster shown before play. Upload a file or paste an /images/... path or https URL.",
  },
  { name: "video_title", label: "Video title", type: "text", maxLength: 160 },
  { name: "video_note", label: "Video note", type: "textarea", rows: 2, maxLength: 400 },
  {
    name: "video_embed_title",
    label: "Embed title",
    type: "text",
    maxLength: 160,
    hint: "Accessible name for the iframe. Describe the video.",
  },
];

/* ─── Study editor: Snapshot ──────────────────────────── */

export const STUDY_SNAPSHOT_FIELDS: FieldDef[] = [
  { name: "snapshot_client", label: "Client", type: "text", maxLength: 120 },
  { name: "snapshot_category", label: "Category", type: "text", maxLength: 120 },
  { name: "snapshot_role", label: "Role", type: "text", maxLength: 160 },
  {
    name: "built_with",
    label: "Built with",
    type: "lines",
    rows: 4,
    hint: "One tool per line.",
  },
  {
    name: "side_cta_text",
    label: "Sidebar CTA text",
    type: "textarea",
    rows: 3,
    maxLength: 400,
    hint: "Empty uses the template default.",
  },
];

/* ─── Study editor: SEO ───────────────────────────────── */

export const STUDY_SEO_FIELDS: FieldDef[] = [
  {
    name: "seo_title",
    label: "SEO title",
    type: "text",
    maxLength: 200,
    counter: 60,
    hint: "Around 60 characters shows fully in search results.",
  },
  {
    name: "seo_description",
    label: "SEO description",
    type: "textarea",
    rows: 3,
    maxLength: 400,
    counter: 160,
    hint: "Around 160 characters shows fully in search results.",
  },
  {
    name: "og_image_url",
    label: "OG / social image",
    type: "image",
    hint: "Fallback for social cards when the poster is empty.",
  },
];
