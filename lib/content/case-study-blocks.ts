/**
 * Case-study block catalogue.
 *
 * One module describes every block kind, its typed content, and the editable
 * fields the (future) admin editor renders from. The public renderer and the
 * admin editor both read from here so the jsonb shape and the form can never
 * drift apart.
 */

export const CASE_STUDY_BLOCK_KINDS = [
  "paragraph",
  "note",
  "pull",
  "states",
  "figure",
  "flow",
  "before_after",
  "proof",
] as const;

export type CaseStudyBlockKind = (typeof CASE_STUDY_BLOCK_KINDS)[number];

export const CASE_STUDY_BLOCK_LABELS: Record<CaseStudyBlockKind, string> = {
  paragraph: "Paragraph",
  note: "Small note",
  pull: "Pull quote",
  states: "Numbered states",
  figure: "Figure",
  flow: "Flow",
  before_after: "Before / after",
  proof: "Client proof",
};

/* ─── Typed content per kind ──────────────────────────── */

export interface CaseStudyParagraphContent {
  text: string;
}

export interface CaseStudyNoteContent {
  text: string;
}

export interface CaseStudyPullContent {
  text: string;
}

export interface CaseStudyStatesContent {
  items: string[];
}

export interface CaseStudyFigureContent {
  image_url: string;
  alt: string;
  caption: string;
}

export type CaseStudyFlowBranchKind = "out" | "sold" | "none";

export interface CaseStudyFlowBranch {
  node: string;
  kind: CaseStudyFlowBranchKind;
  next: string;
}

export interface CaseStudyFlowContent {
  label: string;
  nodes: string[];
  branch_label: string;
  branches: CaseStudyFlowBranch[];
}

export interface CaseStudyBeforeAfterContent {
  before_title: string;
  before_items: string[];
  after_title: string;
  after_items: string[];
}

export interface CaseStudyProofContent {
  context: string;
  paragraphs: string[];
  name: string;
  role: string;
  initials: string;
  source: string;
  rating: number;
}

export interface CaseStudyBlockContentMap {
  paragraph: CaseStudyParagraphContent;
  note: CaseStudyNoteContent;
  pull: CaseStudyPullContent;
  states: CaseStudyStatesContent;
  figure: CaseStudyFigureContent;
  flow: CaseStudyFlowContent;
  before_after: CaseStudyBeforeAfterContent;
  proof: CaseStudyProofContent;
}

export type CaseStudyBlockContent =
  CaseStudyBlockContentMap[CaseStudyBlockKind];

export type CaseStudyBlock = {
  [K in CaseStudyBlockKind]: {
    id: string;
    kind: K;
    sort_order: number;
    content: CaseStudyBlockContentMap[K];
  };
}[CaseStudyBlockKind];

/* ─── Field specs (drives the admin editor later) ─────── */

export type CaseStudyFieldType =
  | "text"
  | "textarea"
  | "lines"
  | "branches"
  | "image"
  | "number";

export interface CaseStudyFieldSpec {
  name: string;
  label: string;
  type: CaseStudyFieldType;
  hint?: string;
  min?: number;
  max?: number;
}

export const CASE_STUDY_BLOCK_FIELDS: Record<
  CaseStudyBlockKind,
  CaseStudyFieldSpec[]
> = {
  paragraph: [{ name: "text", label: "Text", type: "textarea" }],
  note: [{ name: "text", label: "Note", type: "textarea" }],
  pull: [{ name: "text", label: "Quote", type: "textarea" }],
  states: [
    {
      name: "items",
      label: "States",
      type: "lines",
      hint: "One state per line; the numbered chips are generated from the order.",
    },
  ],
  figure: [
    { name: "image_url", label: "Image", type: "image" },
    { name: "alt", label: "Alt text", type: "text" },
    { name: "caption", label: "Caption", type: "text" },
  ],
  flow: [
    { name: "label", label: "Flow label", type: "text" },
    {
      name: "nodes",
      label: "Steps",
      type: "lines",
      hint: "One step per line; numbering is generated from the order.",
    },
    { name: "branch_label", label: "Branch label", type: "text" },
    {
      name: "branches",
      label: "Branches",
      type: "branches",
      hint: "Each branch has a result, an outcome kind (out, sold or none) and the next step.",
    },
  ],
  before_after: [
    { name: "before_title", label: "Before title", type: "text" },
    {
      name: "before_items",
      label: "Before items",
      type: "lines",
      hint: "Leave empty for a single full-width after card.",
    },
    { name: "after_title", label: "After title", type: "text" },
    { name: "after_items", label: "After items", type: "lines" },
  ],
  proof: [
    { name: "context", label: "Context", type: "textarea" },
    {
      name: "paragraphs",
      label: "Quote paragraphs",
      type: "lines",
      hint: "One paragraph per line.",
    },
    { name: "name", label: "Name", type: "text" },
    { name: "role", label: "Role / company", type: "text" },
    { name: "initials", label: "Avatar initials", type: "text" },
    { name: "source", label: "Source label", type: "text" },
    {
      name: "rating",
      label: "Rating",
      type: "number",
      min: 1,
      max: 5,
      hint: "1 to 5 stars.",
    },
  ],
};

/* ─── Safe coercion of stored jsonb ───────────────────── */

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function asRating(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 5;
  const rounded = Math.round(value);
  if (rounded < 1) return 1;
  if (rounded > 5) return 5;
  return rounded;
}

function asBranches(value: unknown): CaseStudyFlowBranch[] {
  if (!Array.isArray(value)) return [];
  const branches: CaseStudyFlowBranch[] = [];
  for (const item of value) {
    const record = asRecord(item);
    const node = asString(record.node);
    const next = asString(record.next);
    if (!node && !next) continue;
    const rawKind = asString(record.kind);
    const kind: CaseStudyFlowBranchKind =
      rawKind === "out" || rawKind === "sold" ? rawKind : "none";
    branches.push({ node, kind, next });
  }
  return branches;
}

/**
 * Coerce a stored `content` jsonb value into the typed shape for `kind`.
 * Never throws and drops malformed list items so a bad row cannot break the
 * page.
 */
export function normalizeBlockContent<K extends CaseStudyBlockKind>(
  kind: K,
  raw: unknown,
): CaseStudyBlockContentMap[K] {
  const record = asRecord(raw);

  switch (kind) {
    case "paragraph":
    case "note":
    case "pull":
      return { text: asString(record.text) } as CaseStudyBlockContentMap[K];
    case "states":
      return { items: asStringList(record.items) } as CaseStudyBlockContentMap[K];
    case "figure":
      return {
        image_url: asString(record.image_url),
        alt: asString(record.alt),
        caption: asString(record.caption),
      } as CaseStudyBlockContentMap[K];
    case "flow":
      return {
        label: asString(record.label),
        nodes: asStringList(record.nodes),
        branch_label: asString(record.branch_label),
        branches: asBranches(record.branches),
      } as CaseStudyBlockContentMap[K];
    case "before_after":
      return {
        before_title: asString(record.before_title),
        before_items: asStringList(record.before_items),
        after_title: asString(record.after_title),
        after_items: asStringList(record.after_items),
      } as CaseStudyBlockContentMap[K];
    case "proof":
      return {
        context: asString(record.context),
        paragraphs: asStringList(record.paragraphs),
        name: asString(record.name),
        role: asString(record.role),
        initials: asString(record.initials),
        source: asString(record.source),
        rating: asRating(record.rating),
      } as CaseStudyBlockContentMap[K];
    default:
      return {} as CaseStudyBlockContentMap[K];
  }
}

/** Canonical empty content for a newly created block. */
export function emptyBlock<K extends CaseStudyBlockKind>(
  kind: K,
): CaseStudyBlockContentMap[K] {
  return normalizeBlockContent(kind, {});
}
