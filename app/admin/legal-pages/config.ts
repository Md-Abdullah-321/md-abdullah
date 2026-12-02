import type { FieldDef } from "@/components/admin/table-editor/field-defs";

/**
 * Allow-listed columns for the legal page editor. The body is edited with a
 * custom textarea + live preview, but it still lives here so the server action
 * and the form share one definition.
 */
export const LEGAL_BODY_FIELD: FieldDef = {
  name: "body",
  label: "Body",
  type: "textarea",
  required: true,
  maxLength: 60000,
};

export const LEGAL_FIELDS: FieldDef[] = [
  { name: "title", label: "Title", type: "text", required: true, maxLength: 160 },
  { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 80 },
  { name: "last_updated", label: "Last updated", type: "date", required: true },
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
  { name: "cta_eyebrow", label: "CTA eyebrow", type: "text", maxLength: 80 },
  {
    name: "cta_heading",
    label: "CTA heading",
    type: "textarea",
    rows: 2,
    maxLength: 200,
    inlineCopy: true,
  },
  {
    name: "cta_lead",
    label: "CTA lead",
    type: "textarea",
    rows: 2,
    maxLength: 400,
    inlineCopy: true,
  },
  {
    name: "cta_primary_label",
    label: "Primary button label",
    type: "text",
    maxLength: 80,
  },
  {
    name: "cta_primary_href",
    label: "Primary button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
  {
    name: "cta_secondary_label",
    label: "Secondary button label",
    type: "text",
    maxLength: 80,
  },
  {
    name: "cta_secondary_href",
    label: "Secondary button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
  {
    name: "cta_secondary_new_tab",
    label: "Open secondary button in a new tab",
    type: "boolean",
  },
  { name: "published", label: "Published", type: "boolean" },
  LEGAL_BODY_FIELD,
];

/** Fields rendered by the generic grid; body has its own editor. */
export const LEGAL_EDITOR_FIELDS: FieldDef[] = LEGAL_FIELDS.filter(
  (field) => field.name !== LEGAL_BODY_FIELD.name,
);
