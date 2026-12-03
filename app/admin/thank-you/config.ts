import type { FieldDef } from "@/components/admin/table-editor/field-defs";

/** Allow-listed columns for the /thank-you page copy. */
export const THANK_YOU_PAGE_FIELDS: FieldDef[] = [
  {
    name: "seo_title",
    label: "Browser title",
    type: "text",
    maxLength: 70,
    hint: "The <title> shown in the tab. The page is hidden from search engines.",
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
  { name: "body", label: "Intro", type: "textarea", rows: 3, maxLength: 400 },
  {
    name: "confirmation_note",
    label: "Confirmation email note",
    type: "text",
    maxLength: 120,
    hint: "Shown only when the visitor's confirmation email was sent. Leave empty to hide.",
  },
  {
    name: "primary_label",
    label: "Back-home button label",
    type: "text",
    maxLength: 60,
  },
  {
    name: "primary_href",
    label: "Back-home button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
  {
    name: "steps_heading",
    label: "Next-steps heading",
    type: "text",
    maxLength: 120,
    inlineCopy: true,
    hint: "Leave empty to hide the heading.",
  },
  {
    name: "steps",
    label: "Next steps",
    type: "pairs",
    rows: 6,
    placeholder: "I read it | I go through what you wrote before I reply.",
    hint: "One step per line: Title | Description. Leave empty to hide the section.",
  },
  {
    name: "work_heading",
    label: "Work links heading",
    type: "text",
    maxLength: 120,
    inlineCopy: true,
    hint: "The case studies listed below it are your published case studies, in /work order.",
  },
  {
    name: "work_all_label",
    label: "All-work button label",
    type: "text",
    maxLength: 60,
  },
  {
    name: "work_all_href",
    label: "All-work button link",
    type: "url",
    hint: "Use /path, #anchor, mailto:, http:// or https://.",
  },
];

/** Allow-listed columns for the contact notification and confirmation emails. */
export const CONTACT_EMAIL_FIELDS: FieldDef[] = [
  {
    name: "notify_email",
    label: "Send new messages to",
    type: "text",
    maxLength: 254,
    placeholder: "you@example.com",
    hint: "Where the \"New inquiry\" email goes, and where a visitor's reply lands. Empty uses the CONTACT_EMAIL setting, then the default.",
  },
  {
    name: "confirm_enabled",
    label: "Send visitors a confirmation email",
    type: "boolean",
    hint: "A branded \"I got your message\" email to the address they entered.",
  },
  {
    name: "confirm_subject",
    label: "Confirmation subject",
    type: "text",
    maxLength: 120,
    hint: "{name} is replaced with the visitor's first name.",
  },
  {
    name: "confirm_body",
    label: "Confirmation message",
    type: "textarea",
    rows: 9,
    maxLength: 1500,
    hint: "Plain text. Blank lines start a new paragraph. {name} is replaced with the visitor's first name.",
  },
];

export const THANK_YOU_FIELDS: FieldDef[] = [
  ...THANK_YOU_PAGE_FIELDS,
  ...CONTACT_EMAIL_FIELDS,
];
