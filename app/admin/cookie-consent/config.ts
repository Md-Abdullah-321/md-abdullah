import type { FieldDef } from "@/components/admin/table-editor/field-defs";

/**
 * Allow-listed columns for the cookie banner editor. Imported by both the
 * server action and the form so the write boundary never drifts.
 */
export const COOKIE_CONSENT_FIELDS: FieldDef[] = [
  {
    name: "enabled",
    label: "Show the cookie banner",
    type: "boolean",
    hint: "Turn off only if you have no analytics or don't need consent. When off, the banner is hidden and analytics load without asking.",
  },
  {
    name: "heading",
    label: "Heading",
    type: "text",
    maxLength: 120,
    hint: "Names the banner for screen readers.",
  },
  {
    name: "body",
    label: "Body",
    type: "textarea",
    rows: 3,
    maxLength: 600,
    hint: "Supports [label](/privacy) links.",
  },
  {
    name: "accept_label",
    label: "Accept button label",
    type: "text",
    maxLength: 40,
  },
  {
    name: "decline_label",
    label: "Decline button label",
    type: "text",
    maxLength: 40,
  },
  {
    name: "policy_label",
    label: "Policy link label",
    type: "text",
    maxLength: 60,
    hint: "Optional link shown in the banner, e.g. “Privacy Policy”.",
  },
  {
    name: "policy_href",
    label: "Policy link",
    type: "url",
    hint: "Use /path, #anchor, http:// or https://.",
  },
  {
    name: "settings_label",
    label: "Cookie settings label",
    type: "text",
    maxLength: 60,
    hint: "The footer control that re-opens the banner.",
  },
];
