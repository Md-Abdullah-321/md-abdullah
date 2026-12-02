import type { FieldDef } from "@/components/admin/table-editor/field-defs";

/** Allow-listed columns for the branded 404 editor. */
export const NOT_FOUND_FIELDS: FieldDef[] = [
  {
    name: "seo_title",
    label: "Browser title",
    type: "text",
    maxLength: 70,
    hint: "The <title> shown in the tab. Also used as the page's metadata title.",
  },
  { name: "eyebrow", label: "Eyebrow", type: "text", maxLength: 60 },
  {
    name: "heading",
    label: "Heading",
    type: "textarea",
    rows: 2,
    maxLength: 160,
    inlineCopy: true,
  },
  {
    name: "body",
    label: "Body",
    type: "textarea",
    rows: 3,
    maxLength: 400,
  },
  {
    name: "primary_label",
    label: "Primary button label",
    type: "text",
    maxLength: 80,
  },
  {
    name: "primary_href",
    label: "Primary button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
  {
    name: "secondary_label",
    label: "Secondary button label",
    type: "text",
    maxLength: 80,
  },
  {
    name: "secondary_href",
    label: "Secondary button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
];
