/**
 * Declarative field configuration for the generic landing-section editors.
 *
 * A field definition describes how one database column is rendered, parsed and
 * validated. Both the client editor and the server action import these configs
 * so the form and the trust boundary never drift apart.
 *
 * This module stays free of JSX so it can be imported from a `"use server"`
 * action module. Field configs are plain, serializable objects because the
 * admin page passes them to client components as props.
 */

import {
  isValidOptionalHref,
  isValidOptionalImage,
  isValidOptionalYouTube,
} from "@/lib/content/validation";

export type FieldType =
  | "text"
  | "textarea"
  | "url"
  | "youtube"
  | "select"
  | "boolean"
  | "number"
  | "lines"
  | "pairs"
  | "date"
  | "image";

export interface SelectOption {
  value: string;
  label: string;
}

export interface FieldDef {
  /** Database column name; also the form field name. */
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  /** Only for `number`: inclusive bounds enforced by the shared parser. */
  min?: number;
  max?: number;
  rows?: number;
  placeholder?: string;
  /** Plain-text help shown under the control. */
  hint?: string;
  /** Show the inline copy convention hint (`*italic*`, `**bold**`). */
  inlineCopy?: boolean;
  /** Show a live "n / limit characters" counter under the control. */
  counter?: number;
  /** Only for `select`. */
  options?: SelectOption[];
  /** Only for `select`: label used for the empty option. */
  emptyOptionLabel?: string;
  /** Only for `url`: validate as an image reference (/images/... or https). */
  image?: boolean;
  /** Value stored when the field is left empty (for NOT NULL columns). */
  fallback?: string;
  /** Skip this field entirely when building payloads. */
  readOnly?: boolean;
}

/* ─── Shared option sets ──────────────────────────────── */

export const SERVICE_ICON_OPTIONS: SelectOption[] = [
  { value: "mic", label: "Microphone — calls & voice" },
  { value: "message", label: "Message — texts & email" },
  { value: "crm", label: "CRM — pipeline & records" },
  { value: "connect", label: "Connect — integrations" },
  { value: "code", label: "Code — custom build" },
  { value: "document", label: "Document — SMS & email set-up" },
  { value: "mail", label: "Mail — email & SMS set-up" },
];

export const SERVICE_KIND_OPTIONS: SelectOption[] = [
  { value: "main", label: "Main card" },
  { value: "also", label: "Also offered" },
];

export const CONTACT_ICON_OPTIONS: SelectOption[] = [
  { value: "calendar", label: "Calendar — book a call" },
  { value: "mail", label: "Mail — email" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "layers", label: "Layers — Upwork" },
  { value: "list", label: "List — Fiverr" },
  { value: "linkedin", label: "LinkedIn" },
];

/* ─── URL / image validation (shared by client + server) ─ */

export function isValidLinkOrEmpty(value: string): boolean {
  return isValidOptionalHref(value);
}

export function isValidImageOrEmpty(value: string): boolean {
  return isValidOptionalImage(value);
}

/* ─── Field parsing helpers ───────────────────────────── */

export function linesToArray(value: string): string[] {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "");
}

export function arrayToLines(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .filter((item): item is string => typeof item === "string")
    .join("\n");
}

export interface PairValue {
  value: string;
  label: string;
}

/** "value | label" per line → jsonb-ready array. */
export function linesToPairs(value: string): PairValue[] {
  return linesToArray(value).map((line) => {
    const separator = line.indexOf("|");
    if (separator === -1) return { value: line, label: "" };
    return {
      value: line.slice(0, separator).trim(),
      label: line.slice(separator + 1).trim(),
    };
  });
}

export function pairsToLines(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .filter(
      (item): item is PairValue =>
        !!item &&
        typeof item === "object" &&
        typeof (item as PairValue).value === "string" &&
        typeof (item as PairValue).label === "string",
    )
    .map((item) => `${item.value} | ${item.label}`)
    .join("\n");
}

/** Convert one raw form value into the shape stored in the database. */
export function parseFieldValue(
  field: FieldDef,
  raw: string | null,
): { value: unknown; error?: string } {
  const text = (raw ?? "").trim();

  if (field.type === "boolean") {
    return { value: text === "on" || text === "true" };
  }

  if (field.type === "number") {
    const parsed = Number.parseInt(text, 10);
    if (!Number.isFinite(parsed)) {
      return { value: 0, error: `${field.label} must be a number.` };
    }
    if (field.min !== undefined && parsed < field.min) {
      return { value: null, error: `${field.label} must be at least ${field.min}.` };
    }
    if (field.max !== undefined && parsed > field.max) {
      return { value: null, error: `${field.label} must be ${field.max} or less.` };
    }
    return { value: parsed };
  }

  if (field.type === "lines") {
    return { value: linesToArray(raw ?? "") };
  }

  if (field.type === "pairs") {
    return { value: linesToPairs(raw ?? "") };
  }

  if (field.type === "date") {
    if (text === "") {
      if (field.required) {
        return { value: null, error: `${field.label} is required.` };
      }
      return { value: null };
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return { value: null, error: `${field.label} must be a valid date.` };
    }
    return { value: text };
  }

  if (field.type === "select") {
    const allowed = new Set((field.options ?? []).map((option) => option.value));
    if (allowed.size > 0 && !allowed.has(text)) {
      return { value: "", error: `${field.label} has an unexpected value.` };
    }
    if (field.required && text === "") {
      return { value: "", error: `${field.label} is required.` };
    }
    return { value: text === "" ? null : text };
  }

  if (field.required && text === "") {
    return { value: null, error: `${field.label} is required.` };
  }

  if (text === "" && field.fallback !== undefined) {
    return { value: field.fallback };
  }

  if (field.maxLength && text.length > field.maxLength) {
    return {
      value: null,
      error: `${field.label} must be under ${field.maxLength} characters.`,
    };
  }

  if (field.type === "url" && text !== "") {
    const valid = field.image ? isValidImageOrEmpty(text) : isValidLinkOrEmpty(text);
    if (!valid) {
      return {
        value: null,
        error: field.image
          ? `${field.label} must be an /images/... path or an https:// URL.`
          : `${field.label} must be a /path, #anchor, mailto:, http:// or https:// link.`,
      };
    }
  }

  if (field.type === "youtube" && text !== "") {
    if (!isValidOptionalYouTube(text)) {
      return {
        value: null,
        error: `${field.label} must be a YouTube watch, share or embed URL.`,
      };
    }
  }

  if (field.type === "image" && text !== "") {
    if (!isValidImageOrEmpty(text)) {
      return {
        value: null,
        error: `${field.label} must be an /images/... path or an https:// URL.`,
      };
    }
  }

  return { value: text === "" ? null : text };
}
